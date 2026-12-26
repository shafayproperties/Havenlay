// app/api/submitVerification/route.js
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { images, userDetails } = body;

    // 1. Get a fresh token
    const tokenRes = await fetch('https://testapi.smileidentity.com/v3/token', {
      method: 'POST',
      headers: {
        'smileid-partner-id': process.env.SMILE_ID_PARTNER_ID,
        'smileid-api-key': process.env.SMILE_ID_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    const { token } = await tokenRes.json();

    // 2. Submit the Biometric KYC job
    const payload = {
      partner_params: {
        job_id: `job_${Date.now()}`,
        user_id: userDetails?.userId || `user_${Date.now()}`,
        job_type: 1, // 1 = Biometric KYC
      },
      image_details: {
        selfie: images.selfie,
      },
      id_info: {
        id_type: "NIN",
        id_number: userDetails?.idNumber || "",
      },
    };

    const result = await fetch('https://testapi.smileidentity.com/v1/id_verification', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await result.json();
    return NextResponse.json({ success: true, result: data });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}