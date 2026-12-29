import { GOAL_SCHEMA, type Goal } from "./schema";
import * as v from "valibot";

const KEY = "goals";

function get<T>(key: string, defaultValue: T): T;
function get<T>(key: string): T | undefined;

function get<T>(key: string, defaultValue?: T): T | undefined {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : defaultValue;
}


const parseGoals = (raw: unknown): Goal[] => {
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((item) => {
        const result = v.safeParse(GOAL_SCHEMA, item);
        return result.success ? [result.output] : [];
    });
};

export const saveGoal = (goal: Goal) => {
    const goals = getGoals();
    goals.push(goal);

    localStorage.setItem(KEY, JSON.stringify(goals));
};

export const setTimeSpent = (id: string, timeSpent: number) => {
    const goals = getGoals();
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;
    goal.timeSpent = timeSpent;

    localStorage.setItem(KEY, JSON.stringify(goals));
};

export const getGoals = (): Goal[] => {
    const stored = localStorage.getItem(KEY);
    let raw: unknown;
    try {
        raw = get<unknown>(KEY);
    } catch {
        raw = undefined;
    }
    const goals = parseGoals(raw);
    const next = JSON.stringify(goals);

    if (stored !== null && stored !== next) localStorage.setItem(KEY, next);
    return goals;
};
