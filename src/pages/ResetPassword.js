import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import { API_CONFIGURED, apiRequest } from '../services/api';

export default function ResetPassword() {
  const [params]=useSearchParams();
  const token=params.get('token') || '';
  const [password,setPassword]=useState('');
  const [confirm,setConfirm]=useState('');
  const [error,setError]=useState('');
  const [done,setDone]=useState(false);
  const [busy,setBusy]=useState(false);

  const submit=async event=>{
    event.preventDefault();
    setError('');
    if(!API_CONFIGURED) return setError('Password recovery is not connected to a Vcation API yet.');
    if(!token) return setError('This reset link is missing its token. Request a new link.');
    if(password.length<8) return setError('Use at least 8 characters for your new password.');
    if(password!==confirm) return setError('The passwords do not match.');
    setBusy(true);
    try {
      await apiRequest('/api/v1/auth/reset-password',{method:'POST',auth:false,body:{token,newPassword:password}});
      setDone(true);
    } catch(requestError) {
      setError(requestError.message || 'This reset link is invalid or expired. Request a new one.');
    } finally { setBusy(false); }
  };

  return <main className="reset-page">
    <section className="reset-card">
      <Link to="/explore" className="auth-back-link"><FiArrowLeft/> Back to Explore</Link>
      <span className="eyebrow">ACCOUNT RECOVERY</span>
      {done ? <>
        <h1>Password updated.</h1>
        <p>Your Vcation password has been changed. You can now sign in with your new password.</p>
        <Link className="button button-green" to="/app/dashboard">Go to sign in <FiCheckCircle/></Link>
      </> : <>
        <h1>Choose a new password.</h1>
        <p>This reset link can be used once and expires after 30 minutes.</p>
        <form className="reset-form" onSubmit={submit}>
          <label>New password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} autoComplete="new-password" required/></label>
          <label>Confirm new password<input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} minLength={8} autoComplete="new-password" required/></label>
          {error&&<p className="form-error">{error}</p>}
          <button className="button button-green" disabled={busy}>{busy?'Updating…':'Reset password'}</button>
        </form>
      </>}
    </section>
  </main>;
}
