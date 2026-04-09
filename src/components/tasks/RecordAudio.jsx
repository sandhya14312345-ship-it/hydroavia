import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMicrophone } from "@fortawesome/free-solid-svg-icons";
import React, { useState, useRef, useEffect } from "react";

const VoiceRecorder = ({ setValue, index }) => {
    const [recording, setRecording] = useState(false);
    const [audioURL, setAudioURL] = useState(null);
    const [audioBlob, setAudioBlob] = useState(null);
    const [isSave, setIsSave] = useState(false);

    const [second, setSecond] = useState("00");
    const [minute, setMinute] = useState("00");
    const [isActive, setIsActive] = useState(false);
    const [counter, setCounter] = useState(0);

    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const streamRef = useRef(null);

    
    const startRecording = async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert("Microphone not supported or insecure context.");
            return;
        }

        try {
            setIsActive(true);

            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });

            streamRef.current = stream;

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(audioChunksRef.current, {
                    type: "audio/webm",
                });

                setAudioBlob(blob); // ✅ Save Blob in state

                const url = URL.createObjectURL(blob);
                setAudioURL(url);

                audioChunksRef.current = [];
            };

            mediaRecorder.start();
            setRecording(true);
        } catch (error) {
            console.error("Microphone access error:", error);
            alert("Please allow microphone permission.");
        }
    };


    const stopRecording = () => {
        setIsActive(false);

        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
        }

        setRecording(false);
    };


    const restartRecording = () => {
        if (recording) stopRecording();

        setAudioURL(null);
        setAudioBlob(null);
        setIsSave(false);

        setCounter(0);
        setSecond("00");
        setMinute("00");

        audioChunksRef.current = [];
    };


    useEffect(() => {
        const convertAndSave = async () => {
            if (isSave && audioBlob) {

                const file = new File([audioBlob], "recorded-audio.webm", {
                    type: "audio/webm",
                });

                setValue(`attachments.${index}.attachmentFile`, file);

                const base64 = await getBase64File(file);

                setValue(`attachments.${index}.attachmentBase64`, base64);
                const recorderElement = document.getElementById(`recorder_${index}`); 
                recorderElement.classList.add("col-12");
                recorderElement.classList.remove("col-6");

                const uploaderrElement = document.getElementById(`uploader_${index}`);
                uploaderrElement.classList.add("d-none");


            }
        };

        convertAndSave();
    }, [isSave, audioBlob]);


    function getBase64File(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.readAsDataURL(file);

            reader.onload = () => {
                const base64 = reader.result.split(";base64,").pop();
                resolve(base64);
            };

            reader.onerror = (error) => reject(error);
        });
    }



    // ⏱ TIMER
    useEffect(() => {
        let intervalId;

        if (isActive) {
            intervalId = setInterval(() => {
                setCounter((prevCounter) => {
                    const newCounter = prevCounter + 1;

                    const secondCounter = newCounter % 60;
                    const minuteCounter = Math.floor(newCounter / 60);

                    setSecond(
                        String(secondCounter).length === 1
                            ? `0${secondCounter}`
                            : secondCounter
                    );
                    setMinute(
                        String(minuteCounter).length === 1
                            ? `0${minuteCounter}`
                            : minuteCounter
                    );

                    return newCounter;
                });
            }, 1000);
        }

        return () => clearInterval(intervalId);
    }, [isActive]);
useEffect(()=>{
   
      if(minute ==5) stopRecording();
},[minute])
    return (
        <div className="border p-3">

            {/* RECORD SCREEN */}
            {!audioURL && (
                <>
                    <div className="d-flex align-items-center justify-content-center mb-3">
                        <FontAwesomeIcon
                            icon={faMicrophone}
                            className={recording ? "blink text-danger" : ""}
                            size="2x"
                        />
                    </div>

                    <div className="text-center mb-2">
                        <span>{minute}</span>
                        <span>:</span>
                        <span>{second}</span>
                    </div>

                    <div className="d-flex gap-2 justify-content-center">
                        <button
                            onClick={startRecording}
                            className="btn btn-primary btn-sm"
                            disabled={recording}
                        >
                            Start
                        </button>

                        <button
                            onClick={stopRecording}
                            className="btn btn-danger btn-sm"
                            disabled={!recording}
                        >
                            Stop
                        </button>
                    </div>
                </>
            )}

            {/* PREVIEW SCREEN */}
            {audioURL && (
                <div className="mt-3 text-center">
                    <audio src={audioURL} controls />

                    {!isSave && (
                        <div className="mt-2 d-flex gap-2 justify-content-center">
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={() => setIsSave(true)}
                            >
                                Save
                            </button>

                            <button
                                onClick={restartRecording}
                                className="btn btn-secondary btn-sm"
                            >
                                Restart
                            </button>
                        </div>
                    )}


                </div>
            )}
        </div>
    );
};

export default VoiceRecorder;
