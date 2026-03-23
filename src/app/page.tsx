import JobsChart from "./components/JobsChart";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <JobsChart />
      </main>
    </div>
  );
}
