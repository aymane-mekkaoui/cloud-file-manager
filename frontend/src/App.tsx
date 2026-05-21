import FileUploader from './components/FileUploader';

export default function App() {
  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">AWS · React · Spring Boot</p>
        <h1>Cloud File Manager</h1>
        <p className="subtitle">
          Securely upload documents and images to Amazon S3 with validation, progress tracking,
          and a clean responsive interface.
        </p>
      </section>
      <FileUploader />
    </main>
  );
}
