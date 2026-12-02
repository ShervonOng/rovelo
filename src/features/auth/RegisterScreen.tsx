import { useState } from 'react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { TopBar } from '@/components/ui/TopBar';
import { TextField } from '@/components/ui/Form';
import { color, space } from '@/design/tokens';
import { useNav } from '@/app/navigation/navigator';
import { useApp } from '@/store/appStore';
import { AuthDivider, AuthSwitch } from './shared';
import { GoogleButton } from './GoogleButton';

/** First-time user: Registration (Name, Email, Google). Lands on the empty home state. */
export function RegisterScreen() {
  const { back, reset, replace } = useNav();
  const signIn = useApp((s) => s.signIn);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});

  const submit = () => {
    const e = {
      name: name.trim() ? undefined : 'What should we call you?',
      email: /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter a valid email',
      password: password.length >= 8 ? undefined : 'Use at least 8 characters',
    };
    setErrors(e);
    if (e.name || e.email || e.password) return;
    signIn({ name: name.trim(), email });
    reset({ name: 'tabs' }, 'forward');
  };

  return (
    <Screen
      footer={
        <>
          <Button onClick={submit}>Create account</Button>
          <AuthSwitch prompt="Have an account?" action="Sign in" onClick={() => replace({ name: 'signIn' })} />
        </>
      }
    >
      <TopBar onBack={back} />
      <Text variant="title">
        Let’s get
        <br />
        you set up
      </Text>
      <Text color={color.textSecondary} style={{ marginTop: space.xs, marginBottom: space.xl }}>
        A few details and you’re ready to add your first tracker.
      </Text>

      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <TextField label="Name" autoComplete="name" value={name} onChange={(v) => (setName(v), setErrors((x) => ({ ...x, name: undefined })))} placeholder="Your name" error={errors.name} />
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(v) => (setEmail(v), setErrors((x) => ({ ...x, email: undefined })))} placeholder="you@example.com" error={errors.email} />
        <TextField
          label="Password"
          type={showPw ? 'text' : 'password'}
          autoComplete="new-password"
          value={password}
          onChange={(v) => (setPassword(v), setErrors((x) => ({ ...x, password: undefined })))}
          placeholder="At least 8 characters"
          error={errors.password}
          trailing={
            <button type="button" onClick={() => setShowPw((v) => !v)} aria-pressed={showPw} style={{ minHeight: 32, padding: '0 4px' }}>
              <Text variant="caption" as="span" color={color.textSecondary} style={{ textDecoration: 'underline' }}>
                {showPw ? 'Hide' : 'Show'}
              </Text>
            </button>
          }
        />
        <AuthDivider />
        <GoogleButton
          onClick={() => {
            signIn({ name: 'Alex Tan', email: 'alex.tan@gmail.com' });
            reset({ name: 'tabs' }, 'forward');
          }}
        />
      </div>
    </Screen>
  );
}
