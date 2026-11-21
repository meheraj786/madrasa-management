import { createCrudService } from "../../common/crud.js";

export const examService = createCrudService("Exam");
export const examResultService = createCrudService("ExamResult");
export const examScheduleService = createCrudService("ExamSchedule");
