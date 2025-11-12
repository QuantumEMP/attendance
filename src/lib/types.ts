export type AttendanceData = Record<string, string>;

export interface ExtractedData {
  signInData: AttendanceData[];
  signOutData: AttendanceData[];
}
