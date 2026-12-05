import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { PassportClient } from "@/components/PassportClient";
import { CLUSTERS, getWorkerByIdOrCode, listPassportLogs, listWorkers } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function SkillPassportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const worker = getWorkerByIdOrCode(id);
  if (!worker) {
    notFound();
  }

  const logs = listPassportLogs(worker.id);
  const allWorkers = listWorkers();
  const cluster = CLUSTERS.find((c) => c.id === worker.clusterId) ?? CLUSTERS[0];
  const verifyUrl = `https://kaajsetu.local/passport/${worker.passportCode}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    margin: 1,
    width: 160,
    color: { dark: "#1c1917", light: "#ffffff" },
  });

  return (
    <PassportClient
      worker={worker}
      cluster={cluster}
      logs={logs}
      allWorkers={allWorkers}
      qrDataUrl={qrDataUrl}
    />
  );
}
