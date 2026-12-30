import { createSignal, createStore, For, Loading, refresh, Show } from "solid-js";
import { Banner } from "../components/Banner";
import { formatDuration } from "../helper";
import { getGoals, setTimeSpent } from "../storage";
import { Goal } from "../schema";

export default function Home() {
    const [goals, setGoals] = createStore(() => getGoals(), [], {ssrSource: "client"})

    const [running, setRunning] = createSignal<string>();
    let start: number
    let timeout: number
    let runningSince: number | undefined;
    let lastNotification: number | undefined;

    const requestNotificationPermission = () => {
        if (Notification.permission !== "granted") {
            Notification.requestPermission()
        }
    }

    const toggle = (id: string) => {
        requestNotificationPermission();

        clearTimeout(timeout)
        if (running() === id) {
            setRunning();
            runningSince = undefined
            return;
        }

        setRunning(id);
        start = Date.now();
        if (!runningSince) runningSince = Date.now();
        nextTick(flush);
    }

    const nextTick = (flush: () => void) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            flush();
            nextTick(flush)
        }, 1000)
    }

    const flush = () => {
        const now = Date.now();
        const passed = (now - start) / 1000;

        setGoals(goals => {
            const goal = goals.find(g => g.id === running());
            if (goal) {
                const next = goal.timeSpent + passed;
                setTimeSpent(goal.id, next);
                goal.timeSpent = next
            }
            return goals;
        })

        start = Date.now()

        if (runningSince) {
            const howLongSinceStartRun = Date.now() - runningSince;
            if (howLongSinceStartRun / 1000 / 60 > 30 && (!lastNotification || ((Date.now() - lastNotification) / 1000 / 60) > 5)) {
                if (Notification.permission === "granted") {
                    new Notification("You have been productive for 30 minutes, take a step back and enjoy a breaks");
                    lastNotification = Date.now()
                }
            }
        }
    }

    const completed = (goal: Pick<Goal, "targetHours" | "timeSpent">) => (goal.timeSpent / 1000 / 60) >= goal.targetHours

    return (
        <main class="bg-linear-to-b from-accent to-base-200 flex items-start">
            <Banner onCreate={() => refresh(goals)} />
            <div class="flex gap-4 p-6">
                <Loading>
                    <For each={goals} keyed={(goal) => goal.id}>
                        {(goal) => <article class="card bg-base-100">
                            <div class="card-body relative pt-10 pb-6">
                                <span class={["badge badge-primary -rotate-5 rounded-none badge-sm absolute top-4", !completed(goal()) && "invisible"]}>COMPLETED</span>
                                <p class="font-bold">{goal().name}</p>
                                <div class="flex gap-4">
                                    <p class="text-3xl font-bold">{formatDuration(goal().timeSpent)}</p>
                                    <button onClick={() => toggle(goal().id)} class="btn btn-circle btn-outline">
                                        <Show when={running() === goal().id} fallback={<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play preview-icon"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause preview-icon"><rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/></svg>
                                        </Show>
                                    </button>
                                </div>
                                <p class="text-current/80">of {goal().targetHours} h</p>
                                <progress class="progress progress-primary" value={goal().timeSpent / 60 / 60} max={goal().targetHours} />
                            </div>
                        </article>}
                    </For>
                </Loading>
            </div>
        </main>
    );
}
