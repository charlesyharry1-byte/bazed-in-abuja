import { NdaGate } from "@/components/auth/NdaGate";
import { BazeApp } from "@/components/BazeApp";

export default function Home() {
  return (
    <NdaGate>
      <BazeApp />
    </NdaGate>
  );
}
