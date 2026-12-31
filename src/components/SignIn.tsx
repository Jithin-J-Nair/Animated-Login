import { useRef, useState, type FormEvent } from 'react';
import { useAuth } from '../contexts/useAuth';
import { signInWithGoogle } from '../lib/googleAuth';
import { setRemember } from '../lib/supabase';
import { BrandMark, EyeMark, GoogleMark } from './Marks';
import Characters, { type Field } from './Characters';

type Mode = 'login' | 'signup' | 'forgot' | 'change';
type Notice = { field?: Field; text: string; denied?: boolean; success?: boolean };

export default function SignIn() {
  const { client, recovering, session, loading, finishRecovery, signOut, preview } = useAuth();
  const [flow, setFlow] = useState<Mode>('login');
  const mode = recovering && session ? 'change' : flow;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focus, setFocus] = useState<Field | null>(null);
  const [visible, setVisible] = useState(false);
  const [turnedBack, setTurnedBack] = useState(false);
  const [remember, toggleRemember] = useState(true);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const mailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const offline = !client && !loading;
  const change = mode === 'change';
  const forgot = mode === 'forgot';
  const signup = mode === 'signup';
  const login = mode === 'login';
  const showEmail = !change;
  const showPassword = !forgot;
  const title = change ? 'New password' : forgot ? 'Forgot password?' : signup ? 'Sign up' : 'Welcome back!';
  const instruction = change ? 'Choose your new password' : forgot ? 'Enter your email to reset your password' : 'Please enter your details';
  const primary = change ? 'Save password' : forgot ? 'Send reset link' : signup ? 'Sign Up' : 'Log In';
  const secondary = signup ? 'Sign up with Google' : 'Log in with Google';

  function resetForm(next: Mode) {
    setFlow(next);
    setNotice(null);
    setPassword('');
    setVisible(false);
    setTurnedBack(false);
    setFocus(null);
    if (recovering) {
      finishRecovery();
      if (session) void signOut().catch(() => setNotice({ text: 'Please try logging out again.' }));
    }
    window.requestAnimationFrame(() => mailRef.current?.focus());
  }
  function onEmail(value: string) {
    setEmail(value);
    setNotice(null);
  }
  function report(field: Field, text: string, denied = false) {
    setNotice({ field, text, denied });
    if (!denied) (field === 'email' ? mailRef : passwordRef).current?.focus();
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || loading) return;
    const address = email.trim();
    if (showEmail && !address) return report('email', 'Enter your email');
    if (showEmail && (!/^\S+@[^\s@]+\.[^\s@]+$/.test(address) || !mailRef.current?.validity.valid)) return report('email', 'Enter a valid email');
    if (showPassword && !password) return report('password', 'Enter your password');
    if ((signup || change) && password.length < 6) return report('password', 'Use at least 6 characters');
    setNotice(null);
    if (!client) {
      if (!login) { setNotice({ text: 'Accounts are unavailable in the offline demo.' }); return; }
      if (!address.endsWith('.test') || password.length < 6) return report('password', 'Use a .test email and 6+ demo characters', true);
      setPassword('');
      preview();
      return;
    }
    setRemember(remember);
    setBusy(true);
    try {
      if (forgot) {
        const { error } = await client.auth.resetPasswordForEmail(address, { redirectTo: location.origin + '/?reset' });
        if (error) throw error;
        setNotice({ text: 'Check your inbox for a reset link.', success: true });
      } else if (change) {
        const { error } = await client.auth.updateUser({ password });
        if (error) throw error;
        finishRecovery();
      } else if (signup) {
        const { error, data } = await client.auth.signUp({ email: address, password, options: { emailRedirectTo: location.origin } });
        if (error) throw error;
        if (!data.session) {
          setPassword('');
          setFlow('login');
          setNotice({ text: 'Check your email to confirm your account.', success: true });
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email: address, password });
        if (error) throw error;
      }
    } catch (err) {
      const reason = (err as Error)?.message || '';
      if (/invalid login|invalid credentials|incorrect password/i.test(reason)) report('password', 'Incorrect email or password', true);
      else if (/not confirmed/i.test(reason)) setNotice({ text: 'Please confirm your email before logging in.' });
      else if (/already registered|already exists/i.test(reason)) report('email', 'This email is already registered');
      else if (/password/i.test(reason)) report('password', 'Please choose a different password');
      else if (/rate limit|too many/i.test(reason)) setNotice({ text: 'Too many attempts. Please try again later.' });
      else if (/email.*invalid/i.test(reason)) report('email', 'Enter a valid email');
      else setNotice({ text: 'Could not connect. Please try again.' });
    } finally { setBusy(false); }
  }
  const field = (name: Field) => {
    const isEmail = name === 'email';
    const label = isEmail ? 'Email' : change ? 'New password' : 'Password';
    const value = isEmail ? email : password;
    const invalid = notice?.field === name;
    return (
      <div className={`entry ${focus === name || value ? 'lifted' : ''} ${invalid ? 'invalid' : ''} ${isEmail ? 'mail-field' : 'password-field'}`}>
        <label htmlFor={name}>{label}</label>
        <input
          id={name} name={name} type={isEmail ? 'email' : visible ? 'text' : 'password'}
          autoComplete={isEmail ? 'email' : login ? 'current-password' : 'new-password'}
          ref={isEmail ? mailRef : passwordRef} value={value} required readOnly={busy}
          spellCheck={false} autoCapitalize="none" maxLength={isEmail ? 254 : 256}
          onFocus={() => { setFocus(name); setTurnedBack(false); }} onBlur={() => setFocus(null)}
          aria-invalid={invalid} aria-describedby={invalid ? `${name}-message` : undefined}
          onChange={(e) => { if (isEmail) onEmail(e.target.value); else { setPassword(e.target.value); setTurnedBack(false); setNotice(null); } }}
        />
        {!isEmail && <button type="button" className="eye-toggle flex items-center justify-center" aria-controls="password" aria-pressed={visible} aria-label={visible ? 'Hide password' : 'Show password'} onMouseDown={e => e.preventDefault()} onClick={() => { setTurnedBack(visible); setVisible(!visible); setNotice(null); }}>
          <EyeMark visible={visible} />
        </button>}
        {invalid && <span id={`${name}-message`} role="alert" className={`field-message ${notice.denied ? 'denied' : ''}`}>{notice.text}</span>}
      </div>
    );
  };
  return (
    <div className="signin-card relative w-full h-full">
      <Characters focus={turnedBack ? null : focus} reveal={visible} rejected={Boolean(notice?.denied)} typed={Math.min(email.length / 22, 1)} hasEmail={email.length > 0} hasPassword={password.length > 0} busy={busy} returned={turnedBack} />
      <section className="login-panel" aria-labelledby="form-heading">
        <BrandMark className="main-mark" />
        <h1 id="form-heading" className={forgot ? 'long-heading' : ''}>{title}</h1>
        <p role="status" className={`instruction ${notice && !notice.field && !notice.success ? 'problem' : ''}`}>
          {notice && !notice.field ? notice.text : offline ? 'Demo only · Use a .test email and 6+ characters' : instruction}
        </p>
        <form className="credentials" onSubmit={submit} noValidate aria-busy={busy || loading}>
          {showEmail && field('email')}
          {showPassword && field('password')}
          {login && <div className="options-row flex items-center justify-between">
            <label className="remember flex items-center">
              <input className="sr-only" type="checkbox" name="remember" checked={remember} onChange={e => toggleRemember(e.target.checked)} />
              <span className="check-box flex items-center justify-center" aria-hidden="true">
                {remember && <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="m3.5 7 2.6 3L11 4" /></svg>}
              </span>
              Remember for 30 days
            </label>
            <button type="button" disabled={busy} onClick={() => resetForm('forgot')} className="forgot">Forgot password?</button>
          </div>}
          <div className={`actions ${login ? '' : 'alternate-actions'}`}>
            <button className="pill primary flex w-full items-center justify-center" disabled={loading || busy} type="submit">
              {busy || loading ? <span className="spinner" role="status" aria-label={loading ? 'Connecting' : 'Submitting'} /> : primary}
            </button>
            {(login || signup) && <button className="pill google flex w-full items-center justify-center" disabled={busy || loading} type="button" onClick={() => {
              setRemember(remember);
              setNotice(null);
              signInWithGoogle('Curriculum', text => setNotice({ text }));
            }}><GoogleMark />{secondary}</button>}
          </div>
        </form>
        <p className="switch-flow flex items-center justify-center">
          {login ? "Don't have an account?" : signup ? 'Already have an account?' : ''}
          <button disabled={busy} type="button" onClick={() => resetForm(login ? 'signup' : 'login')}>{login ? 'Sign Up' : signup ? 'Log In' : 'Back to Log In'}</button>
        </p>
      </section>
    </div>
  );
}
