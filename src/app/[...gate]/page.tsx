import { notFound } from "next/navigation";
import HiddenHomePage from "../hidden-home-page";

const HOME_SEGMENTS = [
  "v236ryc7snjkdfsgnjkksbf8723urjksfnkdbfıuy283uhrıjkbdsf7uhbj",
  "home",
];

type GatePageProps = {
  params: Promise<{
    gate?: string[];
  }>;
};

export default async function GatePage({ params }: GatePageProps) {
  const { gate = [] } = await params;
  const decodedGate = gate.map((segment) => decodeURIComponent(segment));
  const isHomeGate =
    decodedGate.length === HOME_SEGMENTS.length &&
    decodedGate.every((segment, index) => segment === HOME_SEGMENTS[index]);

  if (!isHomeGate) {
    notFound();
  }

  return <HiddenHomePage />;
}
