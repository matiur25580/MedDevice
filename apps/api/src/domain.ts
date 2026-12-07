export const complaintStatuses=["received","triaged","investigating","resolved","closed"] as const; export type ComplaintStatus=typeof complaintStatuses[number];
export const investigationStatuses=["open","evidence_review","finding_recorded","completed"] as const; export type InvestigationStatus=typeof investigationStatuses[number];
export const capaStatuses=["draft","approved","in_progress","effectiveness_review","closed"] as const; export type CapaStatus=typeof capaStatuses[number];
const transitions:Record<string,Record<string,string[]>>={complaint:{received:["triaged"],triaged:["investigating","resolved"],investigating:["resolved"],resolved:["closed"]},investigation:{open:["evidence_review"],evidence_review:["finding_recorded"],finding_recorded:["completed"]},capa:{draft:["approved"],approved:["in_progress"],in_progress:["effectiveness_review"],effectiveness_review:["in_progress","closed"]}};
export function canTransition(kind:"complaint"|"investigation"|"capa",from:string,to:string){return transitions[kind]?.[from]?.includes(to)??false;}
export function assertTransition(kind:"complaint"|"investigation"|"capa",from:string,to:string){if(!canTransition(kind,from,to))throw new Error("INVALID_LIFECYCLE_TRANSITION");}
export function escapeRegex(value:string){return value.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
