import { NdaGate } from "@/components/auth/NdaGate";
import { BazeApp } from "@/components/BazeApp";
import { ScreenShield } from "@/components/security/ScreenShield";

export default function Home() {
  return (
    <ScreenShield>
      <NdaGate>
        <BazeApp />
      </NdaGate>
    </ScreenShield>
  );
}
