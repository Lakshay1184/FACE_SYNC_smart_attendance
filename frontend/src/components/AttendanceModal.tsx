import { useState, useEffect, useRef, useCallback } from 'react';
import type { FC } from 'react';
import { Camera, X, AlertCircle, Clock } from 'lucide-react';
import Webcam from 'react-webcam';
import { faceApi } from '../api';

export const AttendanceModal: FC<{ subjectCode: string }> = ({ subjectCode }) => {
    const [isScanning, setIsScanning] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dismissed, setDismissed] = useState(false);
    const [timeLeft, setTimeLeft] = useState<string>('');
    const webcamRef = useRef<Webcam>(null);

    // Countdown timer
    useEffect(() => {
        const timer = setInterval(() => {
            // Just show a countdown from 5:00
            const now = new Date();
            const seconds = 300 - (now.getSeconds() + now.getMinutes() * 60) % 300;
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            setTimeLeft(`${mins}:${secs.toString().padStart(2, '0')}`);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const dataURItoBlob = (dataURI: string) => {
        const byteString = atob(dataURI.split(',')[1]);
        const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }
        return new Blob([ab], { type: mimeString });
    };

    const handleMarkAttendance = useCallback(async () => {
        if (!webcamRef.current) return;
        
        const imageSrc = webcamRef.current.getScreenshot();
        if (!imageSrc) {
            setError("Failed to capture webcam image");
            return;
        }

        setIsScanning(true);
        setError(null);
        
        try {
            const blob = dataURItoBlob(imageSrc);
            await faceApi.markAttendance(blob, subjectCode);
            setSuccess(true);
        } catch (e: any) {
            setError(e.message || "Face recognition failed. Try again.");
        } finally {
            setIsScanning(false);
        }
    }, [subjectCode]);

    if (dismissed || success) return null;

    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="glass-card rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden relative border border-white/20">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-2xl" />
                <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl" />
                
                <button 
                  onClick={() => setDismissed(true)}
                  className="absolute top-6 right-6 text-muted hover:text-foreground transition-colors z-10"
                >
                    <X size={24} />
                </button>

                <div className="p-8 text-center relative z-10">
                    {/* Timer badge */}
                    <div className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-500 text-sm font-semibold px-4 py-2 rounded-full mb-4 border border-amber-500/20">
                        <Clock size={14} className="animate-pulse" />
                        {timeLeft} remaining
                    </div>

                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Camera className="text-primary" size={32} />
                    </div>
                    
                    <h2 className="text-xl font-bold text-foreground mb-2">Mark Attendance</h2>
                    <p className="text-muted mb-6 text-sm">
                        Class <span className="font-semibold text-foreground">{subjectCode}</span> has started. Verify your face to mark present.
                    </p>

                    <div className="bg-slate-900 rounded-2xl h-48 mb-6 flex flex-col items-center justify-center relative overflow-hidden">
                       <Webcam
                         audio={false}
                         ref={webcamRef}
                         screenshotFormat="image/jpeg"
                         videoConstraints={{ facingMode: "user", width: 640, height: 480 }}
                         className="w-full h-full object-cover"
                       />
                       {/* Face guide */}
                       <div className="absolute inset-8 border-2 border-white/20 rounded-full pointer-events-none" />
                       {isScanning && (
                           <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                             <span className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                           </div>
                       )}
                    </div>

                    {error && (
                        <div className="flex items-center justify-center gap-2 text-red-500 text-sm font-medium mb-4 bg-red-500/10 py-3 px-4 rounded-xl border border-red-500/20">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <button 
                       onClick={handleMarkAttendance}
                       disabled={isScanning}
                       className="w-full bg-primary hover:bg-primary-hover disabled:bg-white/10 text-background font-bold py-4 rounded-xl shadow-[0_8px_30px_rgb(0,210,255,0.3)] hover:shadow-[0_8px_40px_rgb(0,210,255,0.4)] hover:-translate-y-0.5 disabled:shadow-none disabled:translate-y-0 transition-all flex items-center justify-center gap-2"
                    >
                        {isScanning ? (
                            <><span className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin" /> Verifying...</>
                        ) : (
                            <><Camera size={18} /> Verify & Mark Present</>
                        )}
                    </button>

                    <button 
                       onClick={() => setDismissed(true)}
                       className="w-full mt-3 text-muted hover:text-foreground font-medium py-2 text-sm transition-colors"
                    >
                        Skip for now (will be marked absent)
                    </button>
                </div>
            </div>
        </div>
    );
}
