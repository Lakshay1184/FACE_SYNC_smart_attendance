import { useState, useRef, useCallback } from 'react';
import type { FC } from 'react';
import Webcam from 'react-webcam';
import { Camera, ChevronRight, ChevronLeft, Check, Trash2, GraduationCap, X } from 'lucide-react';
import { faceApi } from '../api';

export const SetupModal: FC<{ onComplete: (studentId: string, studentName: string) => void, onCancel?: () => void }> = ({ onComplete, onCancel }) => {
    const [step, setStep] = useState(1);
    const [info, setInfo] = useState({ name: '', email: '', roll_number: '', semester: '', section: '' });
    const [images, setImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [registeredId, setRegisteredId] = useState<string | null>(null);
    const webcamRef = useRef<Webcam>(null);

    const isInfoValid = info.name && info.email && info.roll_number && info.semester && info.section;

    const capture = useCallback(() => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (imageSrc && images.length < 3) {
            setImages(prev => [...prev, imageSrc]);
        }
    }, [images]);

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const handleRegister = async () => {
        if (images.length < 3) {
            setError("Please capture exactly 3 images.");
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const blobs = await Promise.all(
                images.map(async (dataUrl) => {
                    const res = await fetch(dataUrl);
                    return await res.blob();
                })
            );

            const files = blobs.map((b, i) => new File([b], `face_${i}.jpg`, { type: 'image/jpeg' }));
            
            const res = await faceApi.registerStudent(
                info.name,
                info.email,
                info.roll_number,
                info.semester,
                info.section,
                files
            );
            
            setRegisteredId(res.student?.id);
            setStep(3);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Registration failed. Please move closer to the camera.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-10 animate-in fade-in duration-500">
            <div className="glass-card w-full max-w-2xl rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden group">
                {/* Decorative glow */}
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-primary/10 transition-colors duration-1000" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-amber-500/10 transition-colors duration-1000" />
                
                <div className="text-center mb-10 relative z-10">
                    {onCancel && (
                        <button 
                            onClick={onCancel}
                            className="absolute top-0 right-0 p-2 text-muted-foreground hover:text-foreground hover:bg-white/10 rounded-xl transition-all"
                        >
                            <X size={24} />
                        </button>
                    )}
                    <div className="flex items-center justify-center gap-3 mb-6">
                        <GraduationCap className="text-primary" size={36} />
                        <h2 className="text-3xl font-extrabold text-foreground tracking-tight">Student Registration</h2>
                    </div>

                    <div className="flex justify-center items-center gap-4 mt-6 text-sm font-bold">
                        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary text-background' : 'bg-white/5 border border-white/10'}`}>1</div>
                            <span>Info</span>
                        </div>
                        <div className="w-8 h-px bg-white/10" />
                        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary text-background' : 'bg-white/5 border border-white/10'}`}>2</div>
                            <span>Camera</span>
                        </div>
                        <div className="w-8 h-px bg-white/10" />
                        <div className={`flex items-center gap-2 ${step >= 3 ? 'text-primary' : 'text-muted-foreground'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-primary text-background' : 'bg-white/5 border border-white/10'}`}>3</div>
                            <span>Done</span>
                        </div>
                    </div>
                </div>

                <div className="relative z-10">
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="col-span-2 md:col-span-1 space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={info.name}
                                        onChange={(e) => setInfo({ ...info, name: e.target.value })}
                                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 backdrop-blur-md"
                                        placeholder="Enter your name"
                                    />
                                </div>
                                <div className="col-span-2 md:col-span-1 space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        value={info.email}
                                        onChange={(e) => setInfo({ ...info, email: e.target.value })}
                                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 backdrop-blur-md"
                                        placeholder="university@edu.com"
                                    />
                                </div>
                                <div className="col-span-2 md:col-span-1 space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Roll No.</label>
                                    <input
                                        type="text"
                                        value={info.roll_number}
                                        onChange={(e) => setInfo({ ...info, roll_number: e.target.value })}
                                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 backdrop-blur-md"
                                        placeholder="e.g. 101"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4 col-span-2 md:col-span-1">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Semester</label>
                                    <select
                                        value={info.semester}
                                        onChange={(e) => setInfo({ ...info, semester: e.target.value })}
                                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none backdrop-blur-md"
                                    >
                                        <option value="" disabled className="bg-background">—</option>
                                        {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s} className="bg-background text-foreground">{s}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider ml-1">Section</label>
                                    <select
                                        value={info.section}
                                        onChange={(e) => setInfo({ ...info, section: e.target.value })}
                                        className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none backdrop-blur-md"
                                    >
                                        <option value="" disabled className="bg-background">—</option>
                                        {['A','B','C','D','E','F','G','H','I','J','K','L'].map(s => <option key={s} value={s} className="bg-background text-foreground">{s}</option>)}
                                    </select>
                                </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setStep(2)}
                                disabled={!isInfoValid}
                                className="w-full py-4 mt-6 bg-primary text-background disabled:bg-white/5 disabled:text-muted-foreground rounded-2xl font-bold text-lg hover:opacity-90 transition-all shadow-[0_0_20px_rgba(0,210,255,0.3)] hover:shadow-[0_0_30px_rgba(0,210,255,0.5)] disabled:shadow-none flex items-center justify-center gap-2"
                            >
                                Continue to Face Setup <ChevronRight size={20} />
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="flex flex-col items-center">
                            <div className="relative w-[320px] h-[320px] rounded-[2.5rem] overflow-hidden mb-8 border-4 border-white/10 shadow-[0_0_50px_rgba(var(--primary),0.1)] group">
                                <Webcam
                                    audio={false}
                                    ref={webcamRef}
                                    screenshotFormat="image/jpeg"
                                    videoConstraints={{ facingMode: "user", width: 640, height: 480 }}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 pointer-events-none border-[3px] border-primary/50 m-6 rounded-3xl" />
                                <div className="absolute top-0 left-0 w-full h-1.5 bg-primary/80 blur-[2px] opacity-70 animate-[bounce_3s_ease-in-out_infinite] z-20" />
                            </div>

                            <div className="flex justify-center gap-4 mb-8">
                                {[0, 1, 2].map(i => (
                                    <div key={i} className="relative group/thumb">
                                        <div className={`w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center border-2 transition-all duration-300 ${
                                            images[i] ? 'border-primary shadow-[0_0_15px_rgba(var(--primary),0.4)]' : 'bg-white/5 border-dashed border-white/20'
                                        }`}>
                                            {images[i] ? (
                                                <img src={images[i]} alt={`Capture ${i+1}`} className="w-full h-full object-cover" />
                                            ) : (
                                                <Camera className="text-white/20" size={24} />
                                            )}
                                        </div>
                                        {images[i] && (
                                            <button
                                                onClick={() => removeImage(i)}
                                                className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity shadow-md hover:scale-110"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {error && (
                                <div className="bg-destructive/20 border border-destructive/50 text-destructive-foreground text-sm px-6 py-4 rounded-2xl mb-6 text-center font-bold backdrop-blur-md w-full">
                                    {error}
                                </div>
                            )}

                            <div className="flex gap-4 w-full">
                                <button
                                    onClick={() => setStep(1)}
                                    className="px-6 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-foreground font-bold rounded-2xl transition-all flex items-center gap-2 backdrop-blur-md"
                                >
                                    <ChevronLeft size={20} /> Back
                                </button>
                                <button
                                    onClick={capture}
                                    disabled={images.length >= 3 || loading}
                                    className="flex-1 bg-white/10 hover:bg-white/20 text-foreground border border-white/10 font-bold py-4 rounded-2xl transition-all disabled:opacity-40 flex items-center justify-center gap-2 backdrop-blur-md"
                                >
                                    <Camera size={20} /> Capture Face
                                </button>
                                <button
                                    onClick={handleRegister}
                                    disabled={images.length < 3 || loading}
                                    className="flex-1 bg-primary hover:opacity-90 text-background font-bold py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(var(--primary),0.3)] disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-2"
                                >
                                    {loading ? 'Processing...' : 'Complete Phase'}
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="flex flex-col items-center py-12 text-center animate-in zoom-in duration-700">
                            <div className="w-28 h-28 bg-emerald-500/20 rounded-full flex items-center justify-center mb-8 mx-auto shadow-[0_0_50px_rgba(16,185,129,0.3)] relative">
                                <div className="absolute inset-0 bg-emerald-500/10 rounded-full animate-ping" />
                                <Check className="text-emerald-400 w-14 h-14 relative z-10" />
                            </div>
                            <h3 className="text-3xl font-extrabold text-foreground mb-4">Profile Activated!</h3>
                            <p className="text-muted-foreground mb-10 text-lg max-w-sm mx-auto leading-relaxed">
                                You are now securely enrolled in the FaceSync system. Your biometric profile is online.
                            </p>
                            <button
                                onClick={() => {
                                    if (registeredId) onComplete(registeredId, info.name);
                                }}
                                className="w-full py-5 bg-white/10 hover:bg-white/20 text-foreground border border-white/10 rounded-2xl font-bold text-lg transition-all backdrop-blur-md flex items-center justify-center gap-3"
                            >
                                Enter Secure Portal <ChevronRight size={20} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
