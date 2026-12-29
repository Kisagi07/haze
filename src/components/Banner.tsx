import { Component, createSignal } from "solid-js";
import { addGoal } from "../forms";
import { saveGoal } from "../storage";
import type { GoalIssues } from "../schema";

interface BannerProps {
    onCreate?: () => void;
}
export const Banner: Component<BannerProps> = (props) => {

    const [issues, setIssues] = createSignal<GoalIssues>({})

    const nameIssue = () => issues()?.name?.[0];
    const targetHoursIssue = () => issues()?.targetHours?.[0];

    const onSubmit = (e: SubmitEvent & { currentTarget: HTMLFormElement }) => {
        e.preventDefault();
        setIssues({})

        const fm = new FormData(e.currentTarget)
        const result = addGoal(fm);
        if (result.status === "success") {
            saveGoal(result.result)
            e.currentTarget.reset();
            props.onCreate?.()
        } else {
            setIssues(result.issues)
        }
    }

    return (
        <article class="h-screen w-sm bg-neutral relative overflow-hidden pt-[10dvw] text-neutral-content flex flex-col gap-2">
            <div class="absolute right-[-3dvw] top-[-3dvw] bg-primary size-[15dvw] rounded-full text-primary-content flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="7vw" height="7vw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clock preview-icon"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            </div>
            <form onSubmit={onSubmit} class="flex flex-col gap-2 p-4">
                <h1 class="text-[4dvw] font-bold -rotate-5 mb-10">EYES</h1>
                <div>
                    <input name="name" type="text" class="input text-base-content w-full validator" placeholder="Goal.." aria-invalid={nameIssue() ? "true" : "false"} />
                    <p class="validator-hint">{nameIssue()}</p>
                </div>
                <div class="flex gap-2">
                    <div class="w-full">
                        <input name="targetHours" type="number" class="input text-base-content w-full validator" placeholder="Target Hours" aria-invalid={targetHoursIssue() ? "true" : "false"} />
                        <p class="validator-hint">{targetHoursIssue()}</p>
                    </div>
                    <button type="submit" class="btn btn-primary btn-square">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plus preview-icon"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                    </button>
                </div>
            </form>
            <div class="h-4 mt-auto bg-[repeating-linear-gradient(30deg,var(--color-primary)_0_0.5rem,var(--color-neutral)_0.5rem_1rem)]" />
        </article>
    )
};
