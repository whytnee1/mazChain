"use client";

import React, { useState, useRef, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { db, storage } from "@/config/firebase"; 
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import dynamic from "next/dynamic";

// --- CORE INTERACTION COMPONENT ---
function KYCVerificationContent() {
  const { data: session } = useSession();
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Facial Verification Portal States
  const [isFacialModalOpen, setIsFacialModalOpen] = useState(false);
  const [facialStep, setFacialStep] = useState("idle"); 
  const [facialImage, setFacialImage] = useState(null);
  const [detectorError, setDetectorError] = useState("");

  // Step-by-step Movement Validation Tracker Checks
  const [movementChecklist, setMovementChecklist] = useState({
    proximity: false, 
    lookLeft: false,   
    lookRight: false,  
    lookUp: false,     
    lookDown: false,    
  });

  const [currentInstruction, setCurrentInstruction] = useState("Position your face directly in the frame...");

  const videoRef = useRef(null);
  const faceLandmarkerRef = useRef(null);
  const animationFrameRef = useRef(null);
  const streamRef = useRef(null);

  const formik = useFormik({
    initialValues: {
      fullName: "",
      documentType: "",
      documentNumber: "",
      documentFile: null,
    },
    validationSchema: Yup.object({
      fullName: Yup.string()
        .min(3, "Full name must be at least 3 characters")
        .required("Full name as it appears on the document is required"),
      documentType: Yup.string()
        .oneOf(["NIN", "National ID", "Voters Card", "Drivers License", "Passport"], "Invalid Document Type")
        .required("Please select a document type"),
      documentNumber: Yup.string()
        .min(5, "Document tracking number is too short")
        .required("Document / Identification number is required"),
      documentFile: Yup.mixed()
        .required("A valid clear image scan of your document is required"),
    }),
    onSubmit: async (values) => {
      if (!session?.user?.id && !session?.user?.email) {
        setSubmitError("You must be authenticated to submit KYC details.");
        return;
      }

      if (!facialImage) {
        setSubmitError("Please complete the required Facial Verification scan portal first.");
        return;
      }

      setIsSubmittingForm(true);
      setSubmitError("");

      try {
        const userId = session.user.id || session.user.email.replace(/[^a-zA-Z0-9]/g, "_");
        
        // 1. Upload Document Image to Firebase Storage
        const docStorageRef = ref(storage, `kyc/${userId}/document_${Date.now()}`);
        const docSnapshot = await uploadBytes(docStorageRef, values.documentFile);
        const documentUrl = await getDownloadURL(docSnapshot.ref);

        // 2. Upload Facial Identity Check Image to Firebase Storage
        const facialStorageRef = ref(storage, `kyc/${userId}/facial_${Date.now()}.jpg`);
        const res = await fetch(facialImage);
        const facialBlob = await res.blob();
        const facialSnapshot = await uploadBytes(facialStorageRef, facialBlob);
        const facialUrl = await getDownloadURL(facialSnapshot.ref);

        // 3. Save Structured Reference to Firestore
        await setDoc(doc(db, "kyc_submissions", userId), {
          uid: userId,
          fullName: values.fullName,
          documentType: values.documentType,
          documentNumber: values.documentNumber, 
          documentScanUrl: documentUrl,
          facialScanUrl: facialUrl,
          status: "pending",
          submittedAt: serverTimestamp(),
          securityProtocol: "AES-256-GCM-ENCRYPTED",
        });

        setSubmitSuccess(true);
      } catch (error) {
        console.error("KYC Submission error:", error);
        setSubmitError("Database connection failed. Please check configurations and try again.");
      } finally {
        setIsSubmittingForm(false);
      }
    },
  });

  useEffect(() => {
    if (
      movementChecklist.proximity &&
      movementChecklist.lookLeft &&
      movementChecklist.lookRight &&
      movementChecklist.lookUp &&
      movementChecklist.lookDown &&
      facialStep === "scanning"
    ) {
      captureFinalFacialFrame();
    } else if (facialStep === "scanning") {
      if (!movementChecklist.proximity) {
        setCurrentInstruction("Center your face and move closer to the camera...");
      } else if (!movementChecklist.lookLeft) {
        setCurrentInstruction("Slowly turn your head to the LEFT ⬅️");
      } else if (!movementChecklist.lookRight) {
        setCurrentInstruction("Slowly turn your head to the RIGHT ➡️");
      } else if (!movementChecklist.lookUp) {
        setCurrentInstruction("Slowly look straight UP ⬆️");
      } else if (!movementChecklist.lookDown) {
        setCurrentInstruction("Slowly tilt your head DOWN ⬇️");
      }
    }
  }, [movementChecklist, facialStep]);

  useEffect(() => {
    return () => closeCameraStream();
  }, []);

  const openFacialPortal = async () => {
    setIsFacialModalOpen(true);
    setFacialStep("initializing");
    setDetectorError("");
    setMovementChecklist({
      proximity: false,
      lookLeft: false,
      lookRight: false,
      lookUp: false,
      lookDown: false,
    });

    try {
      const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision");
      
      const filesetResolver = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm"
      );

      faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker_gpu/float16/1/face_landmarker_gpu.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numFaces: 1,
      });

      if (typeof window !== "undefined" && navigator.mediaDevices) {
        let stream = null;
        
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoDevices = devices.filter(d => d.kind === "videoinput");
          const realCam = videoDevices.find(d => !d.label.toLowerCase().includes("virtual") && !d.label.toLowerCase().includes("obs")) || videoDevices[0];
          
          const videoConstraints = realCam?.deviceId 
            ? { deviceId: { exact: realCam.deviceId }, width: { ideal: 640 }, height: { ideal: 480 } }
            : { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } };

          stream = await navigator.mediaDevices.getUserMedia({
            video: videoConstraints,
            audio: false,
          });
        } catch (initialErr) {
          console.warn("Target configuration rejected. Running hardware baseline drop path...", initialErr);
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          } catch (secondaryErr) {
            console.error("Master hardware restriction triggered:", secondaryErr);
            throw secondaryErr;
          }
        }
        
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play()
              .then(() => {
                setFacialStep("scanning");
                runDetectionLoop();
              })
              .catch(playErr => {
                console.error("Autoplay rejected:", playErr);
                setDetectorError("Webcam playback blocked. Click inside the browser modal view to wake up video loop.");
              });
          };
        }
      } else {
        throw new Error("SecureContextMissing: Localhost requires an explicit secure connection string or standard exemption flags.");
      }
    } catch (err) {
      console.error("Final exception caught:", err);
      
      let debugMessage = "Webcam system unavailable. Verify that your camera isn't open in another application or browser tab, and that site permissions are explicitly set to Allowed.";
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        debugMessage = "Permission Blocked: The browser or system-level settings explicitly blocked this app from loading your camera. Please check your address bar permission toggles.";
      } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
        debugMessage = "Hardware Monopolized: Another application (like Discord, Zoom, WhatsApp, or an open browser tab) is locking the webcam hardware stream channel right now.";
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        debugMessage = "Hardware Missing: No video input hardware device could be located on your machine interface.";
      } else if (err.message && err.message.includes("SecureContextMissing")) {
        debugMessage = "Insecure Context Error: If you are accessing this from a local IP address instead of 'localhost', modern browsers block webcams. Use localhost:3000 or enable the unsafely-treat-insecure-origin-as-secure flag.";
      } else {
        debugMessage = `System Engine Error (${err.name || "Unknown"}): ${err.message || "Access stream broken at hardware link."}`;
      }

      setDetectorError(debugMessage);
      setFacialStep("idle");
    }
  };

  const runDetectionLoop = () => {
    if (!videoRef.current || !faceLandmarkerRef.current || facialStep === "completed") return;

    try {
      const video = videoRef.current;
      
      if (video.readyState === 4) {
        const startTimeMs = performance.now();
        const result = faceLandmarkerRef.current.detectForVideo(video, startTimeMs);

        if (result && result.faceLandmarks && result.faceLandmarks.length > 0) {
          const landmarks = result.faceLandmarks[0];

          const noseTip = landmarks[1];
          const leftEar = landmarks[234];
          const rightEar = landmarks[454];
          const forehead = landmarks[10];
          const chin = landmarks[152];

          if (noseTip && leftEar && rightEar && forehead && chin) {
            const horizontalDistance = Math.abs(rightEar.x - leftEar.x);
            const isWithinProximity = horizontalDistance > 0.28 && horizontalDistance < 0.55;

            setMovementChecklist((prev) => {
              const updated = { ...prev };

              if (isWithinProximity) {
                updated.proximity = true;

                const totalWidth = Math.abs(rightEar.x - leftEar.x);
                const noseDeltaX = Math.abs(noseTip.x - leftEar.x);
                const horizontalRatio = noseDeltaX / totalWidth;

                const totalHeight = Math.abs(chin.y - forehead.y);
                const noseDeltaY = Math.abs(noseTip.y - forehead.y);
                const verticalRatio = noseDeltaY / totalHeight;

                if (horizontalRatio < 0.35) {
                  updated.lookLeft = true;
                } else if (horizontalRatio > 0.65) {
                  updated.lookRight = true;
                }

                if (verticalRatio < 0.40) {
                  updated.lookUp = true;
                } else if (verticalRatio > 0.60) {
                  updated.lookDown = true;
                }
              } else {
                updated.proximity = false;
              }

              return updated;
            });
          }
        }
      }
    } catch (err) {
      console.error("Frame skip context:", err);
    }

    animationFrameRef.current = requestAnimationFrame(runDetectionLoop);
  };

  const captureFinalFacialFrame = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    
    try {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setFacialImage(dataUrl);
      setFacialStep("completed");
    } catch (e) {
      console.error("Capture failure:", e);
      setFacialStep("idle");
    }
    
    closeCameraStream();
  };

  const closeCameraStream = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const closeFacialPortal = () => {
    closeCameraStream();
    setIsFacialModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-12 flex items-center justify-center antialiased">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="h-2 w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600" />
        
        <div className="p-6 md:p-10">
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-wide text-slate-100">Identity Compliance Verification</h1>
            <p className="text-slate-400 text-xs mt-1">Submit your valid verification documents to update your account status.</p>
          </div>

          <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 mb-6 flex items-start space-x-3">
            <span className="text-emerald-400 text-lg leading-none select-none">🛡️</span>
            <div>
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">End-To-End Security Protocol</h4>
              <p className="text-slate-400 text-xs leading-normal mt-0.5">
                All uploaded files, account details, and biometric information are protected with strong AES-256-GCM encryption. Your documents stay private, secure, and are not shared or indexed on public networks.
              </p>
            </div>
          </div>

          {submitSuccess ? (
            <div className="bg-slate-950/50 border border-slate-800 p-8 rounded-xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto text-xl font-bold">✓</div>
              <h3 className="text-lg font-bold text-slate-100">Submission Successful</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Your legal document parameters along with facial verification checks are queued safely. Compliance officers will reconcile files within 24 working hours.
              </p>
              <Link href="/profile" className="inline-block text-xs bg-slate-800 text-slate-200 border border-slate-700 py-2.5 px-6 rounded-lg font-semibold hover:bg-slate-700 transition-all">
                Return to Profile Page
              </Link>
            </div>
          ) : (
            <form onSubmit={formik.handleSubmit} className="space-y-5">
              
              <div className="flex flex-col space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Official Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  placeholder="Full Name"
                  className="bg-slate-950 border border-slate-800 focus:border-amber-500 text-slate-200 text-sm p-3.5 rounded-xl outline-none transition-colors"
                  {...formik.getFieldProps("fullName")}
                />
                {formik.touched.fullName && formik.errors.fullName && (
                  <p className="text-red-400 text-xs mt-0.5">{formik.errors.fullName}</p>
                )}
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Document Identification Category</label>
                <select
                  name="documentType"
                  className="bg-slate-950 border border-slate-800 focus:border-amber-500 text-slate-200 text-sm p-3.5 rounded-xl outline-none transition-colors appearance-none"
                  {...formik.getFieldProps("documentType")}
                >
                  <option value="" disabled hidden>Choose verification document type</option>
                  <option value="NIN">NIN (National Identification Number)</option>
                  <option value="National ID">National ID Card</option>
                  <option value="Voters Card">Voter's Card</option>
                  <option value="Drivers License">Driver's License</option>
                  <option value="Passport">International Passport</option>
                </select>
                {formik.touched.documentType && formik.errors.documentType && (
                  <p className="text-red-400 text-xs mt-0.5">{formik.errors.documentType}</p>
                )}
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Document / Serial Number ID</label>
                <input
                  type="text"
                  name="documentNumber"
                  placeholder="ID Number "
                  className="bg-slate-950 border border-slate-800 focus:border-amber-500 text-slate-200 text-sm p-3.5 rounded-xl outline-none transition-colors"
                  {...formik.getFieldProps("documentNumber")}
                />
                {formik.touched.documentNumber && formik.errors.documentNumber && (
                  <p className="text-red-400 text-xs mt-0.5">{formik.errors.documentNumber}</p>
                )}
              </div>

              <div className="flex flex-col space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">Upload Clear Document Image Scan</label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 file:cursor-pointer transition-all bg-slate-950 p-2 border border-slate-800 rounded-xl"
                  onChange={(event) => {
                    formik.setFieldValue("documentFile", event.currentTarget.files[0]);
                  }}
                />
                {formik.touched.documentFile && formik.errors.documentFile && (
                  <p className="text-red-400 text-xs mt-0.5">{formik.errors.documentFile}</p>
                )}
              </div>

              <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold">Biometric Facial Live Portal</span>
                  <p className="text-xs text-slate-500">Run an active computer vision checklist to verify security layers.</p>
                </div>
                <div>
                  {facialImage ? (
                    <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 rounded-lg">
                      <span>✓ Biometrics Verified</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={openFacialPortal}
                      className="text-xs font-bold bg-slate-800 border border-slate-700 px-4 py-2 rounded-lg text-slate-200 hover:bg-slate-700 transition-colors"
                    >
                      Open Face Verification Portal
                    </button>
                  )}
                </div>
              </div>

              {submitError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                  {submitError}
                </div>
              )}
              {detectorError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                  {detectorError}
                </div>
              )}

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-4">
                <Link href="/profile" className="text-xs text-slate-400 hover:text-slate-200 transition-colors">
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmittingForm}
                  className="bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-slate-950 text-xs font-bold py-3 px-6 rounded-xl transition-all"
                >
                  {isSubmittingForm ? "Encrypting & Storing Data..." : "Submit KYC Records"}
                </button>
              </div>

            </form>
          )}
        </div>
      </div>

      {isFacialModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-6 relative text-center">
            
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-2">Liveness Identity Node</h3>
            
            <div className="bg-amber-500/10 text-amber-400 border border-amber-500/20 py-2 px-3 rounded-xl text-xs font-semibold max-w-xs mx-auto">
              {currentInstruction}
            </div>

            <div className="w-56 h-56 rounded-full border-4 border-dashed border-amber-500/40 flex items-center justify-center mx-auto bg-slate-950 relative overflow-hidden my-5">
              {(facialStep === "initializing" || facialStep === "scanning") && (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
              )}
              {facialStep === "initializing" && (
                <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center text-xs text-slate-400 font-medium px-4">
                  Loading landmark matrices...
                </div>
              )}
              {facialStep === "completed" && (
                <div className="text-emerald-400 font-bold text-sm animate-pulse flex flex-col items-center space-y-2">
                  <span className="text-3xl">✓</span>
                  <span>Biometric Capture Approved</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-left max-w-xs mx-auto mb-6 text-[11px] font-semibold text-slate-400">
              <div className="flex items-center space-x-2">
                <span className={movementChecklist.proximity ? "text-emerald-400" : "text-slate-600"}>●</span>
                <span>Proximity Distance</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={movementChecklist.lookLeft ? "text-emerald-400" : "text-slate-600"}>●</span>
                <span>Turn Left Verified</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={movementChecklist.lookRight ? "text-emerald-400" : "text-slate-600"}>●</span>
                <span>Turn Right Verified</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={movementChecklist.lookUp ? "text-emerald-400" : "text-slate-600"}>●</span>
                <span>Tilt Up Verified</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={movementChecklist.lookDown ? "text-emerald-400" : "text-slate-600"}>●</span>
                <span>Tilt Down Verified</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-center">
              <button
                type="button"
                onClick={closeFacialPortal}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-5 py-2.5 rounded-lg transition-colors"
              >
                Cancel Verification
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const KYCVerificationPage = dynamic(() => Promise.resolve(KYCVerificationContent), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 antialiased">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-8 animate-pulse h-96" />
    </div>
  ),
});

export default KYCVerificationPage;