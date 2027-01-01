# Infrastructure Failure Simulator

- **Route**: `/architecture?mode=simulation` (`src/routes/architecture.tsx` + `src/components/simulator/InfrastructureSimulator.tsx`)
- **Safety Guarantee**: Runs 100% deterministically in browser React state. Never calls AWS, GitHub Actions, production databases, or monitoring APIs, and displays `"Interactive simulation — no live infrastructure affected."`
- **Scenarios (`src/lib/simulator/scenarios.ts`)**:
  1. `ec2-failure` — EC2 Instance Unavailable
  2. `db-failure` — Database Connection Unavailable
  3. `cicd-failure` — Deployment Pipeline Failure
  4. `high-cpu` — High CPU Utilization (with interactive `Simulation Data` traffic slider)
  5. `container-failure` — Container Health Check Failure
  6. `ssl-expiration` — SSL Certificate Expiration
- **Controls**: Scenario tabs, Start/Pause/Resume/Replay, Previous/Next Step, Reset, Playback Speed (`0.5×`, `1×`, `2×`), Timeline step jump, Engineering Insight toggle, and Exit Simulation (with timer cleanup on unmount).
