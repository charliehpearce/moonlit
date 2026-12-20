const host = 'http://127.0.0.1:9099';
const codes = json(http.get(host + '/emulator/v1/projects/demo-storybook/oobCodes').body).oobCodes;
const entry = codes.find(item => item.email === EMAIL && item.requestType === 'PASSWORD_RESET');
if (!entry) throw Error('Missing password reset email');
const response = http.post(host + '/identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=demo-key', {
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ oobCode: entry.oobCode, newPassword: 'Changed12345' })
});
if (response.status !== 200) throw Error('Password reset failed');
