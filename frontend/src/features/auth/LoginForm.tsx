import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Field } from '../../components/Field';
import { api } from '../../lib/api';
import { useAuth } from './AuthContext';
import { loginSchema } from './schemas';

export function LoginForm() {
  const { signIn } = useAuth(); // GuestRoute redirects once the user is set
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { data } = await api.post('/users/login', values);
      signIn(data.token, data.user);
    } catch (e) {
      setError('root', { message: (e as Error).message });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold">Log in</h1>
      <Field label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <Field label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
      {errors.root && <p role="alert" className="error">{errors.root.message}</p>}
      <button className="btn w-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
      <p className="text-sm">New here? <Link to="/register" className="text-primary underline">Create an account</Link></p>
    </form>
  );
}
