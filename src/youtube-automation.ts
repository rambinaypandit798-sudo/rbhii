// RB Assistant — YouTube Automation (manual edit, no Lovable AI)
// Kaam: video upload ki taiyaari — title, description, thumbnail, schedule.
// Upload khud se nahi hoga. Job pehle ApprovalPanel mein jayega,
// Vinay "Haan" kahega, tabhi upload ke liye taiyaar hoga.
// YouTube channel connect karna Vinay ka kaam hai — Settings se, ek baar.
// Koi API key is file mein nahi hai.

import { prepareYouTubeJob, type YouTubeJob } from "./automation";

export type YouTubeUploadRequest = YouTubeJob & {
  videoFileName: string;
  // scheduleAt: ISO date string, ya null = abhi nahi, sirf taiyaar karo
};

export function createYouTubeUpload(input: Partial<YouTubeUploadRequest>): YouTubeUploadRequest {
  const job = prepareYouTubeJob(input);
  return {
    ...job,
    videoFileName: input.videoFileName ?? "",
  };
}

// Upload se pehle ki jaanch — khaali title ya bina file ke aage nahi badhega.
export function youtubeJobIsReady(job: YouTubeUploadRequest): boolean {
  return job.title.trim().length > 0 && job.videoFileName.trim().length > 0;
}

// Approval ke bina upload nahi — ye hamesha true hai.
export function youtubeUploadNeedsApproval(): true {
  return true;
}
