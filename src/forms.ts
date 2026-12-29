import * as v from "valibot";
import { GOAL_SCHEMA } from "./schema";

interface SuccessResult<T extends v.GenericSchema> {
    status: "success";
    result: v.InferOutput<T>
};
interface FailResult<T extends v.GenericSchema> {
    status: "fail";
    issues: v.FlatErrors<T>['nested']
}

type Result<T extends v.GenericSchema> = SuccessResult<T> | FailResult<T>

export const addGoal = (formData: FormData):Result<typeof GOAL_SCHEMA> => {
    const data = Object.fromEntries(formData.entries());
    const result = v.safeParse(GOAL_SCHEMA, data);
    if (!result.success) {
        return { status: "fail", issues: v.flatten(result.issues).nested }
    }

    return { status: "success", result: result.output }
};
