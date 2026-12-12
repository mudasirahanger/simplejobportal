import { Suspense } from 'react';
import EditJob from '@/components/EditJob';
import Spinner from '@/components/Spinner';

export default function EditJobPage({ params }) {
  return (
    <Suspense fallback={<Spinner />}>
      <EditJobLoader params={params} />
    </Suspense>
  );
}

async function EditJobLoader({ params }) {
  const { id } = await params;
  return <EditJob id={id} />;
}