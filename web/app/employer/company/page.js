'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { api } from '@/lib/api';
import Spinner from '@/components/Spinner';
import CompanyLogo from '@/components/CompanyLogo';

export default function CompanyPage() {
  const { token } = useAuth();
  const { ready } = useRequireAuth('employer');
  const router = useRouter();
  const [company, setCompany] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (ready) api('/company', { token }).then((c) => setCompany(c ?? {}));
  }, [ready, token]);

  if (!ready || !company) return <Spinner />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage('');

    const body = new FormData(e.target);
    if (!body.get('logo')?.size) body.delete('logo'); // no file chosen → don't send an empty file

    try {
      await api('/company', { method: 'POST', token, body });
      router.push('/employer');
    } catch (err) {
      setErrors(err.errors);
      setMessage(err.message);
      setSaving(false);
    }
  };

  const input = (name, label, props = {}) => (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input name={name} defaultValue={company[name] ?? ''} {...props}
        className={`form-control ${errors[name] ? 'is-invalid' : ''}`} />
      <div className="invalid-feedback">{errors[name]?.[0]}</div>
    </div>
  );

  return (
    <div className="row justify-content-center">
      <div className="col-lg-7">
        <h1 className="h4 mb-3">{company.id ? 'Edit company profile' : 'Create company profile'}</h1>

        <form onSubmit={handleSubmit} className="card card-body shadow-sm">
          {message && <div className="alert alert-danger py-2">{message}</div>}

          {company.id && (
            <div className="mb-3">
              <CompanyLogo company={company} size={72} />
            </div>
          )}

          {input('name', 'Company name', { required: true })}
          {input('website', 'Website', { type: 'url', placeholder: 'https://' })}
          {input('location', 'Location')}

          <div className="mb-3">
            <label className="form-label">About the company</label>
            <textarea name="description" rows={5} defaultValue={company.description ?? ''} className="form-control" />
          </div>

          {input('logo', 'Logo (image, max 2MB)', { type: 'file', accept: 'image/*' })}

          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save company'}</button>
        </form>
      </div>
    </div>
  );
}