import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Avatar } from '../../components/Avatar';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';
import { ACCEPTED_IMAGES, toDataUrl } from '../../lib/image';
import { useAuth } from '../auth/AuthContext';
import { profileSchema } from './schemas';

export function SettingsPage() {
  const { user, setUser } = useAuth();
  const { register, handleSubmit, resetField, setError, formState: { errors, isSubmitting, isSubmitSuccessful } } =
    useForm({ resolver: zodResolver(profileSchema), defaultValues: { fullName: user?.fullName ?? '', bio: user?.bio ?? '' } });
  if (!user) return null;

  const onSubmit = handleSubmit(async ({ image, ...values }) => {
    try {
      const profilePic = image?.[0] ? await toDataUrl(image[0]) : undefined;
      const { data } = await api.put('/users/update-profile', { ...values, profilePic }, { timeout: 60000 });
      setUser(data.user);
      resetField('image');
    } catch (e) {
      setError('root', { message: (e as Error).message });
    }
  });

  return (
    <div className="h-full overflow-y-auto p-6">
      <form onSubmit={onSubmit} noValidate className="mx-auto max-w-md space-y-4">
        <Link to="/" className="text-primary md:hidden">Back</Link>
        <h1 className="text-2xl font-bold">Settings</h1>
        <div className="flex items-center gap-4">
          <Avatar user={user} size="size-20" />
          <p className="text-sm break-all opacity-60">{user.email}</p>
        </div>
        <Field label="Profile picture" type="file" accept={ACCEPTED_IMAGES} error={errors.image?.message} {...register('image')} />
        <Field label="Full name" error={errors.fullName?.message} {...register('fullName')} />
        <Field label="Bio" error={errors.bio?.message} {...register('bio')} />
        {errors.root && <p role="alert" className="error">{errors.root.message}</p>}
        {isSubmitSuccessful && !errors.root && <p role="status" className="text-sm text-green-700">Profile saved.</p>}
        <button className="btn" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save changes'}</button>
      </form>
    </div>
  );
}
