// lib/authActions.js

import { auth, database } from './firebase'; // <-- ADDED 'database' import
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendEmailVerification } from 'firebase/auth'; // <-- ADDED createUser and signIn/signOut
import { ref, set } from 'firebase/database'; // <-- ADDED database utilities

/**
 * Handles user registration, sends verification email, and saves profile data to the database.
 * @param {object} formData - Object containing email, password, fullName, cellphoneNumber, borrowerId, role.
 * @returns {object} { success: boolean, message: string }
 */
export const registerBorrower = async (formData) => { // <-- EXPORT ADDED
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
        return { 
            success: false, 
            message: err.message || 'An unknown error occurred during registration.' 
        };
    }
};


/**
 * Attempts to sign in a user and checks if their email is verified.
 * @param {string} email
 * @param {string} password
 * @returns {object} { success: boolean, user: userCredential.user, needsVerification: boolean, message: string }
 */
export const signInBorrower = async (email, password) => { // <-- EXPORT IS CORRECT HERE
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
export const resendVerificationEmail = async (email, password) => { // <-- EXPORT IS CORRECT HERE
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
        result.message = 'Could not verify credentials to resend email.';
    } finally {
        // Ensure the user is logged out after this operation
        if (userCredential) {
            await signOut(auth).catch(err => console.error("Error signing out after resend attempt:", err));
        }
    }
    return result;
};