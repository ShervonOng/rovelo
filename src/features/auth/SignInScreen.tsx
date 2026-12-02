import { useState } from 'react';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { TopBar } from '@/components/ui/TopBar';
import { TextField } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, space } from '@/design/tokens';
import { useNav } from '@/app/navigation/navigator';
import { useApp } from '@/store/appStore';
import { AuthDivider, AuthSwitch } from './shared';
import { GoogleButton } from './GoogleButton';

/** Re-entry path: "Sign into your account". Returning users land on a populated home. */
export function SignInScreen() {
  const { back, reset, replace } = useNav();
  const signIn = useApp((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  const submit = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter the email you signed up with');
    const name = email.split('@')[0]!.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    signIn({ name, email }, { returning: true });
    reset({ name: 'tabs' }, 'forward');
  };

  return (
    <Screen
      footer={
        <>
          <Button onClick={submit}>Sign in</Button>
          <AuthSwitch prompt="Don't have an account?" action="Sign up" onClick={() => replace({ name: 'register' })} />
        </>
      }
    >
      <TopBar onBack={back} />
      <Text variant="title">
        Sign into
        <br />
        your account
      </Text>
      <Text color={color.textSecondary} style={{ marginTop: space.xs, marginBottom: space.xl }}>
        Welcome back. Your trackers are where you left them.
      </Text>

      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(v) => (setEmail(v), setError(undefined))} placeholder="you@example.com" error={error} />
        <TextField
          label="Password"
          type="password"
          revealable
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          trailing={
            <button type="button" onClick={() => toast('Reset link sent to your email')} style={{ minHeight: 32, padding: '0 4px' }}>
              <Text variant="caption" as="span" color={color.textSecondary} style={{ textDecoration: 'underline' }}>
                Forgot?
              </Text>
            </button>
          }
        />
        <AuthDivider />
        <GoogleButton
          onClick={() => {
            signIn({ name: 'Alex Tan', email: 'alex.tan@gmail.com' }, { returning: true });
            reset({ name: 'tabs' }, 'forward');
          }}
        />
      </div>
    </Screen>
  );
}
