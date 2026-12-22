/**
 * Companion Component
 * Interactive learning session component with voice chat functionality
 * Handles real-time communication, speech visualization, and session management
 */

"use client"

import { cn, configureAssistant, getSubjectColor } from '@/lib/utils'
import { vapi } from '@/lib/vapi.sdk'
import Image from 'next/image'
import React, { useEffect, useRef, useState } from 'react'
import { Mic, MicOff } from 'lucide-react'
import Lottie, { LottieRefCurrentProps } from 'lottie-react'
import soundwaves from '@/constants/soundwaves.json'
import { addToSessionHistory, getSessionAllowance } from '@/lib/actions/companion.actions'
import { MAX_SESSION_MINUTES, MAX_SESSIONS_PER_DAY } from '@/constants'
import { CompanionComponentProps } from '@/types'

/**
 * Interface for saved chat messages
 */
interface SavedMessages {
    role: string;
    content: string;
}

/**
 * Enum for call status states
 */
enum CallStatus {
    INACTIVE = "INACTIVE",
    CONNECTING = "CONNECTING",
    ACTIVE = "ACTIVE",
    FINISHED = "FINISHED"
}

/**
 * Formats seconds as m:ss
 */
const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

/**
 * Companion Component for interactive learning sessions
 * @param props - Component props including companion and user details
 * @returns An interactive learning session interface
 */
const CompanionComponent = ({ companionId, subject, topic, name, userName, userImage, style, voice, duration }: CompanionComponentProps) => {
    // State management for call status and UI
    const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE)
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [isMuted, setIsMuted] = useState(false)
    const [messages, setMessages] = useState<SavedMessages[]>([])
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [elapsedSeconds, setElapsedSeconds] = useState(0)
    const lottieRef = useRef<LottieRefCurrentProps>(null)
    // True only once the call has really connected, so failed calls are not saved as lessons
    const callStartedRef = useRef(false)

    const sessionMinutes = Math.min(Math.max(duration || 1, 1), MAX_SESSION_MINUTES)

    /**
     * Effect to control sound wave animation based on speaking state
     */
    useEffect(() => {
        if (isSpeaking) lottieRef.current?.play()
        else lottieRef.current?.stop()
    }, [isSpeaking])

    /**
     * Effect to show the session timer while a call is active
     */
    useEffect(() => {
        if (callStatus !== CallStatus.ACTIVE) return
        setElapsedSeconds(0)
        const interval = setInterval(() => setElapsedSeconds((s) => s + 1), 1000)
        return () => clearInterval(interval)
    }, [callStatus])

    /**
     * Effect to set up event listeners for voice API
     * Handles call events, messages, and speech states
     */
    useEffect(() => {
        const onCallStart = () => {
            callStartedRef.current = true
            setErrorMessage(null)
            setCallStatus(CallStatus.ACTIVE)
        }
        const onCallEnd = () => {
            setCallStatus(CallStatus.FINISHED)
            setIsSpeaking(false)
            if (callStartedRef.current) {
                callStartedRef.current = false
                addToSessionHistory(companionId).catch((error) =>
                    console.error('Failed to save session history', error))
            }
        }

        const onMessage = (message: Message) => {
            if (message.type === 'transcript' && message.transcriptType === 'final') {
                const newMessage = { role: message.role, content: message.transcript }
                setMessages((prev) => [newMessage, ...prev])
            }
        }

        const onSpeechStart = () => setIsSpeaking(true)
        const onSpeechEnd = () => setIsSpeaking(false)
        const onError = (error: unknown) => {
            console.error('Voice session error', error)
            if (!callStartedRef.current) {
                setErrorMessage("Couldn't start the session. Check your microphone permission and try again.")
                setCallStatus(CallStatus.INACTIVE)
            }
        }

        // Set up event listeners
        vapi.on('call-start', onCallStart)
        vapi.on('call-end', onCallEnd)
        vapi.on('message', onMessage)
        vapi.on('error', onError)
        vapi.on('speech-start', onSpeechStart)
        vapi.on('speech-end', onSpeechEnd)

        // Clean up event listeners, and hang up if the user leaves the page mid-call
        return () => {
            vapi.off('call-start', onCallStart)
            vapi.off('call-end', onCallEnd)
            vapi.off('message', onMessage)
            vapi.off('error', onError)
            vapi.off('speech-start', onSpeechStart)
            vapi.off('speech-end', onSpeechEnd)
            vapi.stop()
        }
    }, [companionId])

    /**
     * Effect to hang up when the tab or window is closed mid-call
     */
    useEffect(() => {
        const onPageHide = () => vapi.stop()
        window.addEventListener('pagehide', onPageHide)
        return () => window.removeEventListener('pagehide', onPageHide)
    }, [])

    /**
     * Toggles microphone mute state
     */
    const toggleMicrophone = () => {
        const isMuted = vapi.isMuted()
        vapi.setMuted(!isMuted)
        setIsMuted(!isMuted)
    }

    /**
     * Initiates a learning session call
     */
    const handleCall = async () => {
        setErrorMessage(null)
        setMessages([])
        setIsMuted(false)
        setCallStatus(CallStatus.CONNECTING)

        // Daily cap, checked before any paid Vapi call is created
        try {
            const { allowed } = await getSessionAllowance()
            if (!allowed) {
                setErrorMessage(`You've used all ${MAX_SESSIONS_PER_DAY} voice sessions for today. Please come back tomorrow.`)
                setCallStatus(CallStatus.INACTIVE)
                return
            }
        } catch (error) {
            console.error('Failed to check session allowance', error)
            setErrorMessage("Couldn't start the session. Please try again.")
            setCallStatus(CallStatus.INACTIVE)
            return
        }

        const assistantOverrides = {
            variableValues: { subject, topic, style },
        }

        // start() resolves to null (and emits 'error') when the call could not be created
        const call = await vapi.start(configureAssistant(voice, style, duration), assistantOverrides)
        if (!call && !callStartedRef.current) {
            setErrorMessage((prev) => prev ?? "Couldn't start the session. Please try again.")
            setCallStatus(CallStatus.INACTIVE)
        }
    }

    /**
     * Ends the current learning session
     */
    const handleDisconnect = () => {
        setCallStatus(CallStatus.FINISHED)
        vapi.stop()
    }

    // Display only: keep the newest transcript line in view
    const transcriptRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const el = transcriptRef.current
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }, [messages])

    const statusLabel = {
        [CallStatus.INACTIVE]: 'Ready',
        [CallStatus.CONNECTING]: 'Connecting…',
        [CallStatus.ACTIVE]: 'Live',
        [CallStatus.FINISHED]: 'Session ended',
    }[callStatus]

    return (
        <section className='grid grid-cols-[1.35fr_1fr] gap-4 max-lg:grid-cols-1'>
            {/* Session stage */}
            <div className='session-stage'>
                {/* Status pill */}
                <div className='absolute left-5 top-5 flex items-center gap-2 rounded-full bg-canvas px-3 py-1.5 text-[13px] font-medium text-ink-secondary'>
                    <span className={cn('size-2 rounded-full bg-ink-tertiary', callStatus === CallStatus.ACTIVE && 'bg-[#e30000] animate-pulse', callStatus === CallStatus.CONNECTING && 'bg-brand animate-pulse')} />
                    {statusLabel}
                </div>

                {/* Companion orb with icon / sound wave animation */}
                <div
                    className={cn('session-orb', callStatus === CallStatus.CONNECTING && 'animate-pulse')}
                    data-speaking={callStatus === CallStatus.ACTIVE && isSpeaking}
                    style={{ backgroundColor: getSubjectColor(subject) }}
                >
                    {/* Static companion icon */}
                    <div className={cn("absolute transition-opacity duration-700", callStatus === CallStatus.ACTIVE ? 'opacity-0' : 'opacity-100')}>
                        <Image
                            src={`/icons/${subject}.svg`}
                            alt={subject}
                            width={96}
                            height={96}
                            className='max-sm:w-16'
                        />
                    </div>
                    {/* Sound wave animation */}
                    <div className={cn('absolute transition-opacity duration-700', callStatus === CallStatus.ACTIVE ? 'opacity-100' : 'opacity-0')}>
                        <Lottie
                            lottieRef={lottieRef}
                            animationData={soundwaves}
                            autoplay={false}
                            className='size-[200px] max-sm:size-[150px]'
                        />
                    </div>
                </div>

                {/* Name and session timer */}
                <div className='flex flex-col items-center gap-1 text-center'>
                    <p className='text-[24px] font-semibold tracking-[-0.02em]'>{name}</p>
                    <p className='text-[15px] tabular-nums text-ink-secondary'>
                        {callStatus === CallStatus.ACTIVE
                            ? `${formatTime(elapsedSeconds)} / ${formatTime(sessionMinutes * 60)}`
                            : `Up to ${sessionMinutes} min · ends automatically`}
                    </p>
                </div>

                {/* Floating control bar */}
                <div className='control-bar'>
                    {/* Microphone toggle button */}
                    <button
                        className='mic-btn'
                        onClick={toggleMicrophone}
                        disabled={callStatus !== CallStatus.ACTIVE}
                        data-muted={isMuted}
                        aria-label={isMuted ? 'Turn on the mic' : 'Turn off the mic'}
                        title={isMuted ? 'Turn on the mic' : 'Turn off the mic'}
                    >
                        {isMuted ? <MicOff className='size-5' strokeWidth={1.75} /> : <Mic className='size-5' strokeWidth={1.75} />}
                    </button>
                    {/* Session control button */}
                    <button
                        className={cn("btn-pill min-w-[180px]", callStatus === CallStatus.ACTIVE && '!bg-[#e30000] hover:!bg-[#c90000]', callStatus === CallStatus.CONNECTING && 'animate-pulse')}
                        onClick={callStatus === CallStatus.ACTIVE ? handleDisconnect : handleCall}
                        disabled={callStatus === CallStatus.CONNECTING}
                    >
                        {callStatus === CallStatus.ACTIVE
                            ? "End session"
                            : callStatus === CallStatus.CONNECTING
                                ? "Connecting…"
                                : callStatus === CallStatus.FINISHED
                                    ? "Start a new session"
                                    : "Start session"
                        }
                    </button>
                </div>

                {errorMessage && (
                    <p className='max-w-[420px] rounded-xl bg-red-50 px-4 py-3 text-center text-[14px] text-[#e30000]' role='alert'>{errorMessage}</p>
                )}
            </div>

            {/* Transcript */}
            <div className='card flex h-[560px] flex-col overflow-hidden max-lg:h-[440px]'>
                <div className='flex items-center justify-between gap-3 px-5 py-4 shadow-[inset_0_-1px_0_var(--hairline)]'>
                    <p className='text-[17px] font-semibold'>Transcript</p>
                    <div className='flex items-center gap-2 text-[14px] text-ink-secondary'>
                        <Image src={userImage} alt={userName} width={24} height={24} className='rounded-full' />
                        {userName}
                    </div>
                </div>
                <div ref={transcriptRef} className='flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-4'>
                    {messages.length === 0 ? (
                        <p className='m-auto max-w-[240px] text-center text-[15px] text-ink-tertiary'>
                            Your conversation will appear here as you talk.
                        </p>
                    ) : (
                        // Messages are stored newest first; show them oldest first like a chat
                        [...messages].reverse().map((message, index) => (
                            <p key={index} className={message.role === 'assistant' ? 'bubble-assistant' : 'bubble-user'}>
                                {message.content}
                            </p>
                        ))
                    )}
                </div>
            </div>
        </section>
    )
}

export default CompanionComponent
