const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const frontendUrl = () => (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
const callbackUrl = (provider) => `${(process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, '')}/api/auth/${provider}/callback`;
const signState = (provider) => jwt.sign({ provider, nonce: crypto.randomBytes(16).toString('hex') }, process.env.JWT_SECRET, { expiresIn: '10m' });
const issueToken = (user) => jwt.sign({ id: String(user.id), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

const redirectError = (res, message) => res.redirect(`${frontendUrl()}/login?social_error=${encodeURIComponent(message)}`);

const startGoogle = (req, res) => {
  if (!process.env.JWT_SECRET || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return redirectError(res, 'Google login is not configured. Add Google OAuth credentials to backend .env.');
  }
  const params = new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: callbackUrl('google'), response_type: 'code', scope: 'openid email profile', state: signState('google'), prompt: 'select_account' });
  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
};

const startFacebook = (req, res) => {
  if (!process.env.JWT_SECRET || !process.env.FACEBOOK_APP_ID || !process.env.FACEBOOK_APP_SECRET) {
    return redirectError(res, 'Facebook login is not configured. Add Facebook app credentials to backend .env.');
  }
  const params = new URLSearchParams({ client_id: process.env.FACEBOOK_APP_ID, redirect_uri: callbackUrl('facebook'), state: signState('facebook'), scope: 'email,public_profile', response_type: 'code' });
  return res.redirect(`https://www.facebook.com/${process.env.FACEBOOK_GRAPH_VERSION || 'v23.0'}/dialog/oauth?${params}`);
};

async function getProviderProfile(provider, code) {
  if (provider === 'google') {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET, redirect_uri: callbackUrl('google'), grant_type: 'authorization_code' }) });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error('Google token exchange failed. Check OAuth credentials and callback URL.');
    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${tokenData.access_token}` } });
    const profile = await profileResponse.json();
    if (!profileResponse.ok || !profile.sub || !profile.email || profile.email_verified !== true) throw new Error('Google account email could not be verified.');
    return { providerId: profile.sub, email: profile.email.toLowerCase(), name: profile.name || profile.email.split('@')[0], picture: profile.picture || null };
  }
  const tokenUrl = new URL(`https://graph.facebook.com/${process.env.FACEBOOK_GRAPH_VERSION || 'v23.0'}/oauth/access_token`);
  tokenUrl.search = new URLSearchParams({ client_id: process.env.FACEBOOK_APP_ID, client_secret: process.env.FACEBOOK_APP_SECRET, redirect_uri: callbackUrl('facebook'), code }).toString();
  const tokenResponse = await fetch(tokenUrl);
  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok || !tokenData.access_token) throw new Error('Facebook token exchange failed. Check app credentials and callback URL.');
  const profileUrl = new URL(`https://graph.facebook.com/${process.env.FACEBOOK_GRAPH_VERSION || 'v23.0'}/me`);
  profileUrl.search = new URLSearchParams({ fields: 'id,name,email,picture.type(large)', access_token: tokenData.access_token }).toString();
  const profileResponse = await fetch(profileUrl);
  const profile = await profileResponse.json();
  if (!profileResponse.ok || !profile.id || !profile.email) throw new Error('Facebook did not return an email address. Ensure email permission is enabled.');
  return { providerId: profile.id, email: profile.email.toLowerCase(), name: profile.name || profile.email.split('@')[0], picture: profile.picture?.data?.url || null };
}

async function finishSocialLogin(provider, req, res) {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing from backend .env.');
    const { code, state, error } = req.query;
    if (error) return redirectError(res, `${provider} authorization was cancelled.`);
    if (!code || !state) return redirectError(res, 'OAuth callback is missing required parameters.');
    const stateData = jwt.verify(String(state), process.env.JWT_SECRET);
    if (stateData.provider !== provider) throw new Error('OAuth state validation failed.');
    const profile = await getProviderProfile(provider, String(code));
    const providerColumn = provider === 'google' ? 'google_id' : 'facebook_id';
    const [matched] = await pool.execute(`SELECT id,name,email,role,profile_picture FROM users WHERE ${providerColumn} = ? OR email = ? LIMIT 1`, [profile.providerId, profile.email]);
    let user = matched[0];
    if (user) {
      await pool.execute(`UPDATE users SET ${providerColumn} = ?, name = COALESCE(NULLIF(name,''), ?) WHERE id = ?`, [profile.providerId, profile.name, user.id]);
      if (!user.profile_picture && profile.picture) await pool.execute('UPDATE users SET profile_picture = ? WHERE id = ?', [profile.picture, user.id]);
      user = { ...user, profile_picture: user.profile_picture || profile.picture || null };
    } else {
      const randomPassword = crypto.randomBytes(48).toString('hex');
      const passwordHash = await bcrypt.hash(randomPassword, 10);
      const [insert] = await pool.execute(`INSERT INTO users (name,email,password,phone,role,address,profile_picture,${providerColumn}) VALUES (?,?,?,?,?,?,?,?)`, [profile.name.slice(0,80), profile.email, passwordHash, 'Not provided', 'customer', 'Not provided', profile.picture, profile.providerId]);
      user = { id: insert.insertId, name: profile.name.slice(0,80), email: profile.email, role: 'customer', profile_picture: profile.picture };
    }
    const token = issueToken(user);
    return res.redirect(`${frontendUrl()}/auth/callback#token=${encodeURIComponent(token)}`);
  } catch (error) {
    console.error(`${provider} OAuth error:`, error.message);
    return redirectError(res, error.message || `${provider} login failed.`);
  }
}

const googleCallback = (req, res) => finishSocialLogin('google', req, res);
const facebookCallback = (req, res) => finishSocialLogin('facebook', req, res);

module.exports = { startGoogle, startFacebook, googleCallback, facebookCallback };