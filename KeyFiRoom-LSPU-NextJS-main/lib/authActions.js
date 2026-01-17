// lib/authActions.js

import { auth, database } from './firebase'; 
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    sendEmailVerification, 
    // --- NEW: Import sendPasswordResetEmail ---
    sendPasswordResetEmail 
} from 'firebase/auth'; 
import { ref, set } from 'firebase/database'; 

/**
 * Handles user registration, sends verification email, and saves profile data to the database.
 * @param {object} formData - Object containing email, password, fullName, cellphoneNumber, borrowerId, role.
 * @returns {object} { success: boolean, message: string }
 */
export const registerBorrower = async (formData) => { 
    const { email, password, fullName, cellphoneNumber, borrowerId, role } = formData;
    
    // Client-side validation (for fields not checked by UI)
    if (!email || !password || !borrowerId || !fullName || !cellphoneNumber) {
        return { success: false, message: 'All fields are required.' };
    }

    try {
        // 1. Create User in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 2. Send the verification email
        await sendEmailVerification(user);

        // 3. Store user data in Realtime DB (Source of truth for profile)
        await set(ref(database, `Borrowers/${user.uid}`), {
            email: user.email,
            fullName: fullName,
            cellphoneNumber: cellphoneNumber,
            borrowerId: borrowerId,
            role: role,
            createdAt: new Date().toISOString(),
        });

        return { 
            success: true, 
            message: 'Registration successful! Please check your email to verify your account.' 
        };

    } catch (err) {
        console.error("Registration failed:", err);

        const errorMessages = {
            'auth/email-already-in-use': 'This email is already registered. Please sign in or use a different email.',
            'auth/invalid-email': 'Please provide a valid email address.',
            'auth/weak-password': 'Password should be at least 6 characters.',
            'auth/network-request-failed': 'Network error. Please check your connection and try again.'
        };

        return { 
            success: false, 
            message: errorMessages[err.code] || err.message || 'An unknown error occurred during registration.' 
        };
    }
};


/**
 * Attempts to sign in a user and checks if their email is verified.
 * @param {string} email
 * @param {string} password
 * @returns {object} { success: boolean, user: userCredential.user, needsVerification: boolean, message: string }
 */
export const signInBorrower = async (email, password) => { 
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        if (user.emailVerified) {
            return { success: true, user: user, needsVerification: false, message: 'Login successful.' };
        } else {
            // Log user out immediately if unverified
            await signOut(auth);
            return { 
                success: true,
                user: user,
                needsVerification: true, 
                message: 'Please verify your email before logging in.' 
            };
        }
    } catch (err) {
        let message = 'An unknown error occurred during login.';
        if (err.code === 'auth/invalid-credential') {
            message = 'Invalid email or password.';
        }
        console.error("Login failed:", err);
        return { success: false, user: null, needsVerification: false, message: message };
    }
};

/**
 * Resends the verification email.
 * @param {string} email
 * @param {string} password
 * @returns {object} { success: boolean, message: string }
 */
export const resendVerificationEmail = async (email, password) => { 
    if (!email || !password) {
        return { success: false, message: 'Email and password are required to resend verification.' };
    }

    let result = { success: false, message: 'Could not resend email.' };
    let userCredential = null;

    try {
        // Temporarily log in to get the user object
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        if (userCredential.user && !userCredential.user.emailVerified) {
            await sendEmailVerification(userCredential.user);
            result = { success: true, message: 'A new verification email has been sent. Please check your inbox.' };
        } else if (userCredential.user && userCredential.user.emailVerified) {
             result = { success: false, message: 'Email is already verified. Please try logging in again.' };
        }
    } catch (err) {
        const resendErrors = {
            'auth/invalid-credential': 'Invalid email or password. Please double-check and try again.',
            'auth/user-not-found': 'No account exists with that email. Please register first.',
            'auth/network-request-failed': 'Network error. Please check your connection and try again.'
        };
        result.message = resendErrors[err.code] || 'Could not verify credentials to resend email.';
        console.error('Resend verification failed:', err);
    } finally {
        // Ensure the user is logged out after this operation
        if (userCredential) {
            await signOut(auth).catch(err => console.error("Error signing out after resend attempt:", err));
        }
    }
    return result;
};


/**
 * Sends a password reset email to the specified email address.
 * @param {string} email
 * @returns {object} { success: boolean, message: string }
 */
export const sendResetPasswordEmail = async (email) => { 
    if (!email) {
        return { success: false, message: "Email is required to reset password." };
    }
    try {
        // Use the Firebase auth service to send the reset email
        await sendPasswordResetEmail(auth, email);
        return { 
            success: true, 
            message: "Password reset link sent! Check your email inbox."
        };
    } catch (error) {
        let errorMessage = "Failed to send password reset email.";
        
        // Use a generic success message for user-not-found for security reasons
        if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
             errorMessage = "If an account exists with that email, a password reset link has been sent.";
        } else if (error.code === 'auth/invalid-email') {
            errorMessage = "Please provide a valid email address.";
        } else {
            console.error("Firebase reset error:", error);
        }

        return { success: false, message: errorMessage };
    }
}