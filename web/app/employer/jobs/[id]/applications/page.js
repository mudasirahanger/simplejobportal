import { Suspense } from 'react';
import Applicants from '@/components/Applicants';
import Spinner from '@/components/Spinner';

export default function ApplicantsPage({ params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <ApplicantsLoader params={params} />
    </Suspense>
  );
}

async function ApplicantsLoader({ params }) {
  const { id } = await params;
  return <Applicants jobId={id} />;
}