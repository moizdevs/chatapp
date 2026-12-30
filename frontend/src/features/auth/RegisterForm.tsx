import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';
import { useAuth } from './AuthContext';
import { registerSchema } from './schemas';

export function RegisterForm() {
  const { signIn } = useAuth();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(registerSchema), defaultValues: { fullName: '', email: '', password: '' } });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { data } = await api.post('/users/signup', values);
      signIn(data.token, data.newUser);
    } catch (e) {
      setError('root', { message: (e as Error).message });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold">Create account</h1>
      <Field label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
      <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <Field label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
      {errors.root && <p role="alert" className="error">{errors.root.message}</p>}
      <button className="btn w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating…' : 'Create account'}</button>
      <p className="text-sm">Have an account? <Link to="/login" className="text-primary underline">Log in</Link></p>
    </form>
  );
}
