// The web demo shows alerts inside the app only; phone notifications need the iOS or Android app.
export async function notifyNow(_title: string, _body: string) {}

export async function setMondayReminder(_on: boolean, _title: string, _body: string) {
  return false;
}

export const canNotify = false;
