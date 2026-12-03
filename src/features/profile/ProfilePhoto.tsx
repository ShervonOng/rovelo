import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2 } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Row, RowGroup, TextField } from '@/components/ui/Form';
import { toast } from '@/components/ui/Toast';
import { color, font, space } from '@/design/tokens';
import { useApp, type User } from '@/store/appStore';
import { initials } from '@/lib/format';

/** Square-crop and downscale to 256 px JPEG so it stays small enough to keep on the device. */
async function toAvatarDataUrl(file: File, size = 256): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    canvas.getContext('2d')!.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Profile picture: the photo if set, otherwise initials (unchanged default). */
export function Avatar({ user, size = 72, onClick, badge }: { user: User; size?: number; onClick?: () => void; badge?: boolean }) {
  const face = user.photo ? (
    <img src={user.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', display: 'block' }} />
  ) : (
    initials(user.name)
  );
  const body = (
    <span
      aria-hidden={onClick ? undefined : true}
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: size / 2,
        display: 'grid',
        placeItems: 'center',
        background: color.accent,
        color: color.onAccent,
        fontFamily: font.serif,
        fontStyle: 'italic',
        fontSize: size * 0.39,
        flexShrink: 0,
      }}
    >
      {face}
      {badge ? (
        <span
          aria-hidden
          style={{
            position: 'absolute',
            right: -2,
            bottom: -2,
            width: size * 0.36,
            height: size * 0.36,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            background: '#FFF8F2',
            color: color.onAccent,
            boxShadow: '0 0 0 3px #3A0E0D',
          }}
        >
          <Camera size={size * 0.19} strokeWidth={2} />
        </span>
      ) : null}
    </span>
  );
  return onClick ? (
    <button type="button" onClick={onClick} aria-label={user.photo ? 'Change profile photo' : 'Add a profile photo'} style={{ borderRadius: '50%', flexShrink: 0 }}>
      {body}
    </button>
  ) : (
    body
  );
}

/** Choose / take / remove — shared by the avatar tap and Edit profile. */
function PhotoOptions({ onDone }: { onDone: () => void }) {
  const user = useApp((s) => s.user);
  const updateUser = useApp((s) => s.updateUser);
  const library = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);

  const onFile = async (f?: File) => {
    if (!f) return;
    try {
      updateUser({ photo: await toAvatarDataUrl(f) });
      toast('Profile photo updated');
      onDone();
    } catch {
      toast('That image couldn’t be used — try another');
    }
  };

  return (
    <>
      <input ref={library} type="file" accept="image/*" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
      <input ref={camera} type="file" accept="image/*" capture="user" hidden onChange={(e) => void onFile(e.target.files?.[0])} />
      <RowGroup>
        <Row icon={<ImagePlus size={18} />} label="Choose from library" onClick={() => library.current?.click()} />
        <Row icon={<Camera size={18} />} label="Take a photo" onClick={() => camera.current?.click()} />
        {user?.photo ? (
          <Row
            icon={<Trash2 size={18} />}
            label="Remove photo"
            danger
            onClick={() => {
              updateUser({ photo: undefined });
              toast('Photo removed — showing your initials');
              onDone();
            }}
          />
        ) : null}
      </RowGroup>
    </>
  );
}

export function ProfilePhotoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const user = useApp((s) => s.user);
  return (
    <Sheet open={open} onClose={onClose} title={user?.photo ? 'Profile photo' : 'Add a profile photo'} subtitle="Help your Amigos recognise you.">
      <PhotoOptions onDone={onClose} />
    </Sheet>
  );
}

/** Edit profile: photo, name and email. "Change photo" opens the same photo options. */
export function EditProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const user = useApp((s) => s.user);
  const updateUser = useApp((s) => s.updateUser);
  const [step, setStep] = useState<'details' | 'photo'>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  useEffect(() => {
    if (open && user) {
      setStep('details');
      setName(user.name);
      setEmail(user.email);
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!user) return null;

  if (step === 'photo') {
    return (
      <Sheet open={open} onClose={onClose} onBack={() => setStep('details')} title="Profile photo">
        <PhotoOptions onDone={() => setStep('details')} />
      </Sheet>
    );
  }

  const save = () => {
    const e = {
      name: name.trim() ? undefined : 'Add your name',
      email: /^\S+@\S+\.\S+$/.test(email.trim()) ? undefined : 'Enter a valid email',
    };
    setErrors(e);
    if (e.name || e.email) return;
    updateUser({ name: name.trim(), email: email.trim() });
    toast('Profile saved');
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Edit profile">
      <div style={{ display: 'flex', flexDirection: 'column', gap: space.lg }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: space.md }}>
          <Avatar user={{ ...user, name: name || user.name }} size={64} onClick={() => setStep('photo')} />
          <Button variant="glass" full={false} onClick={() => setStep('photo')} style={{ minHeight: 44, padding: `0 ${space.md}px`, fontSize: 14 }}>
            {user.photo ? 'Change photo' : 'Add photo'}
          </Button>
        </div>
        <TextField label="Name" autoComplete="name" value={name} onChange={(v) => (setName(v), setErrors((x) => ({ ...x, name: undefined })))} error={errors.name} />
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(v) => (setEmail(v), setErrors((x) => ({ ...x, email: undefined })))} error={errors.email} />
        <Button onClick={save}>Save</Button>
      </div>
    </Sheet>
  );
}
