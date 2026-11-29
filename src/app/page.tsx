import { SlipUploader } from "@/components/client/SlipUploader";

export default function HomePage(): React.JSX.Element {
  return (
    <main className="min-h-screen bg-qc-canvas px-4 py-10 text-qc-text-main sm:py-16">
      <div className="mx-auto max-w-md">
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-qc-text-main">
            ตรวจสอบสลิปและ QR Code
          </h1>
          <p className="mt-2 text-sm text-qc-text-muted">
            อัปโหลดสลิปโอนเงินธนาคารหรือพร้อมเพย์เพื่อตรวจสอบความถูกต้องของข้อมูล
          </p>
        </header>

        <SlipUploader />
      </div>
    </main>
  );
}
