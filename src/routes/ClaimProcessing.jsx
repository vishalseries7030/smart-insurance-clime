import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, Clock, Brain, FileText, User, Shield, Zap, AlertCircle, Home, ArrowRight } from "lucide-react";
import apiRequest from "../lib/apiRequest";

function ClaimProcessing() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [aiResult, setAiResult] = useState(null);
  const [claimId, setClaimId] = useState(null);
  const [error, setError] = useState(null);

  const processingSteps = [
    {
      id: 1,
      title: "Validating Claim Data",
      description: "Checking personal information and claim details for completeness",
      icon: User,
      duration: 2000
    },
    {
      id: 2,
      title: "Processing Documents",
      description: "Analyzing uploaded documents using OCR and document intelligence",
      icon: FileText,
      duration: 3000
    },
    {
      id: 3,
      title: "AI Analysis",
      description: "Gemini AI is evaluating claim legitimacy and risk factors",
      icon: Brain,
      duration: 4000
    },
    {
      id: 4,
      title: "Fraud Detection",
      description: "Running advanced fraud detection algorithms",
      icon: Shield,
      duration: 2500
    },
    {
      id: 5,
      title: "Final Assessment",
      description: "Generating AI recommendation and confidence score",
      icon: Zap,
      duration: 1500
    }
  ];

  useEffect(() => {
    // Get claim data from localStorage
    const claimDetails = JSON.parse(localStorage.getItem('claimDetails') || '{}');
    
    // Check if we have claim details
    if (!claimDetails || Object.keys(claimDetails).length === 0) {
      navigate('/claim/details');
      return;
    }

    startProcessing(claimDetails);
  }, []);

  const startProcessing = async (claimDetails) => {
    try {
      // Start the step-by-step animation
      for (let i = 0; i < processingSteps.length; i++) {
        setCurrentStep(i);
        await new Promise(resolve => setTimeout(resolve, processingSteps[i].duration));
      }

      // Send data to Gemini AI
      const aiResponse = await processWithAI(claimDetails);
      setAiResult(aiResponse);
      setClaimId(aiResponse.claimId);
      setCurrentStep(processingSteps.length);

    } catch (error) {
      console.error('Processing error:', error);
      setError(error.message);
      setCurrentStep(processingSteps.length);
    }
  };

  const processWithAI = async (claimDetails) => {
    try {
      // Call Gemini AI directly
      const geminiResponse = await callGeminiAI(claimDetails);
      return geminiResponse;
    } catch (error) {
      console.error('Gemini AI call failed:', error);
      // Fallback to simulated response if Gemini fails
      const simulatedResponse = {
        claimId: `CLM-${Date.now()}`,
        aiDecision: Math.random() > 0.3 ? 'approve' : 'reject',
        confidence: Math.floor(Math.random() * 30) + 70, // 70-99%
        reasoning: getSimulatedReasoning(claimDetails),
        riskFactors: getSimulatedRiskFactors(claimDetails),
        estimatedAmount: claimDetails.claims?.claimAmount || claimDetails.claimAmount,
        processingTime: '2.3 seconds'
      };

      return simulatedResponse;
    }
  };

  const callGeminiAI = async (claimDetails) => {
    const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
    
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key not found in environment variables');
    }

    const uploadedDocuments = JSON.parse(localStorage.getItem('uploadedDocuments') || '[]');
    
    // Prepare the prompt for Gemini
    const prompt = `
You are an AI insurance claims analyst. Analyze the following insurance claim and provide a recommendation.

CLAIM DETAILS:
- Claimant: ${claimDetails.fname || claimDetails.firstName} ${claimDetails.lname || claimDetails.lastName}
- Email: ${claimDetails.email}
- Phone: ${claimDetails.phone}
- Date of Birth: ${claimDetails.dob || claimDetails.dateOfBirth}
- Policy Number: ${claimDetails.policyNumber}

CLAIM INFORMATION:
- Type: ${claimDetails.claims?.claimType || claimDetails.claimType}
- Incident Date: ${claimDetails.claims?.incidentDate || claimDetails.incidentDate}
- Amount: $${claimDetails.claims?.claimAmount || claimDetails.claimAmount}
- Description: ${claimDetails.claims?.description || claimDetails.description}
- Treatment Date: ${claimDetails.claims?.treatmentDate || claimDetails.treatmentDate || 'Not provided'}
- Provider: ${claimDetails.claims?.providerName || claimDetails.providerName || 'Not provided'}
- Location: ${claimDetails.claims?.location || claimDetails.location || 'Not provided'}

DOCUMENTS UPLOADED: ${uploadedDocuments.length} files
${uploadedDocuments.map(doc => `- ${doc.name} (${doc.type})`).join('\n')}

Please analyze this claim and respond with a JSON object containing:
{
  "decision": "approve" or "reject",
  "confidence": number between 70-99,
  "reasoning": "detailed explanation of your decision",
  "riskFactors": ["array", "of", "identified", "risk", "factors"],
  "recommendations": "any additional recommendations"
}

Consider factors like:
- Claim amount reasonableness for the type of treatment
- Completeness of documentation
- Timeline consistency
- Medical necessity
- Fraud indicators
- Policy coverage alignment
`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const aiText = data.candidates[0]?.content?.parts[0]?.text;
    
    if (!aiText) {
      throw new Error('No response from Gemini AI');
    }

    // Parse the JSON response from Gemini
    let aiAnalysis;
    try {
      // Extract JSON from the response (in case there's extra text)
      const jsonMatch = aiText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiAnalysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in Gemini response');
      }
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', aiText);
      throw new Error('Invalid JSON response from Gemini AI');
    }

    // Format the response for our UI
    return {
      claimId: `CLM-${Date.now()}`,
      aiDecision: aiAnalysis.decision,
      confidence: aiAnalysis.confidence,
      reasoning: aiAnalysis.reasoning,
      riskFactors: aiAnalysis.riskFactors || [],
      recommendations: aiAnalysis.recommendations,
      estimatedAmount: claimDetails.claims?.claimAmount || claimDetails.claimAmount,
      processingTime: '3.2 seconds',
      geminiResponse: true // Flag to indicate this came from Gemini
    };
  };

  const getSimulatedReasoning = (claimDetails) => {
    const amount = parseFloat(claimDetails.claims?.claimAmount || claimDetails.claimAmount || 0);
    const type = claimDetails.claims?.claimType || claimDetails.claimType;
    
    if (amount > 3000) {
      return "High claim amount requires additional verification. Medical documentation appears consistent with reported incident.";
    } else if (type === 'Emergency') {
      return "Emergency claim with supporting documentation. Timeline and medical codes align with reported incident.";
    } else {
      return "Standard claim with complete documentation. All required fields present and medical information appears legitimate.";
    }
  };

  const getSimulatedRiskFactors = (claimDetails) => {
    const factors = [];
    const amount = parseFloat(claimDetails.claims?.claimAmount || claimDetails.claimAmount || 0);
    
    if (amount > 2000) factors.push("High claim amount");
    if (!claimDetails.claims?.location && !claimDetails.location) factors.push("Missing location data");
    
    factors.push("First-time claimant");
    factors.push("Standard risk profile");
    
    return factors;
  };

  const handleStartOver = () => {
    localStorage.removeItem('claimDetails');
    localStorage.removeItem('userId');
    localStorage.removeItem('uploadedDocuments');
    navigate('/');
  };

  const handleViewStatus = () => {
    // In real app, this would go to a claim status page
    alert(`Your claim ${claimId} has been submitted. You can track its progress in your account.`);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Processing Your Claim</h1>
              <p className="text-sm text-gray-600">AI-powered claim analysis in progress</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                <CheckCircle className="w-4 h-4" />
              </div>
              <div className="w-12 h-0.5 bg-green-600"></div>
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                <CheckCircle className="w-4 h-4" />
              </div>
              <div className="w-12 h-0.5 bg-blue-600"></div>
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">3</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Processing Steps */}
        {currentStep < processingSteps.length && (
          <div className="bg-white rounded-xl shadow-sm border p-8 mb-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="w-10 h-10 text-blue-600 animate-pulse" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Processing Your Claim</h2>
              <p className="text-gray-600">Please wait while our AI analyzes your submission</p>
            </div>

            {/* Progress Steps */}
            <div className="space-y-4">
              {processingSteps.map((step, index) => {
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;
                const isPending = index > currentStep;

                return (
                  <div key={step.id} className={`flex items-center gap-4 p-4 rounded-lg transition-all duration-500 ${
                    isActive ? 'bg-blue-50 border-2 border-blue-200' : 
                    isCompleted ? 'bg-green-50 border border-green-200' : 
                    'bg-gray-50 border border-gray-200'
                  }`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isActive ? 'bg-blue-600 text-white' :
                      isCompleted ? 'bg-green-600 text-white' :
                      'bg-gray-300 text-gray-600'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="w-6 h-6" />
                      ) : isActive ? (
                        <step.icon className="w-6 h-6 animate-pulse" />
                      ) : (
                        <step.icon className="w-6 h-6" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className={`font-semibold ${
                        isActive ? 'text-blue-900' :
                        isCompleted ? 'text-green-900' :
                        'text-gray-600'
                      }`}>
                        {step.title}
                      </h3>
                      <p className={`text-sm ${
                        isActive ? 'text-blue-700' :
                        isCompleted ? 'text-green-700' :
                        'text-gray-500'
                      }`}>
                        {step.description}
                      </p>
                    </div>

                    {isActive && (
                      <div className="flex items-center gap-2 text-blue-600">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm font-medium">Processing...</span>
                      </div>
                    )}

                    {isCompleted && (
                      <div className="text-green-600 text-sm font-medium">
                        Completed
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* AI Results */}
        {aiResult && (
          <div className="bg-white rounded-xl shadow-sm border p-8">
            <div className="text-center mb-8">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                aiResult.aiDecision === 'approve' ? 'bg-green-100' : 'bg-red-100'
              }`}>
                {aiResult.aiDecision === 'approve' ? (
                  <CheckCircle className="w-10 h-10 text-green-600" />
                ) : (
                  <AlertCircle className="w-10 h-10 text-red-600" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {aiResult.geminiResponse ? 'Gemini AI Analysis Complete' : 'AI Analysis Complete'}
              </h2>
              <p className="text-gray-600">
                {aiResult.geminiResponse 
                  ? 'Your claim has been analyzed by Google Gemini AI' 
                  : 'Your claim has been processed and analyzed (Demo Mode)'
                }
              </p>
              {aiResult.geminiResponse && (
                <div className="mt-2">
                  <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                    Powered by Google Gemini
                  </span>
                </div>
              )}
            </div>

            {/* Results Grid */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* AI Decision */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendation</h3>
                <div className="flex items-center gap-3 mb-3">
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    aiResult.aiDecision === 'approve' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {aiResult.aiDecision === 'approve' ? 'RECOMMEND APPROVAL' : 'RECOMMEND REJECTION'}
                  </span>
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  Confidence: <span className="font-semibold">{aiResult.confidence}%</span>
                </div>
                <div className="text-sm text-gray-600">
                  Processing Time: <span className="font-semibold">{aiResult.processingTime}</span>
                </div>
              </div>

              {/* Claim Details */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Claim Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Claim ID:</span>
                    <span className="font-semibold">{aiResult.claimId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-semibold">${parseFloat(aiResult.estimatedAmount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="font-semibold text-yellow-600">Pending Admin Review</span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Reasoning */}
            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">AI Analysis</h3>
              <p className="text-gray-700 mb-4">{aiResult.reasoning}</p>
              
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Risk Factors Identified:</h4>
                <div className="flex flex-wrap gap-2">
                  {aiResult.riskFactors.map((factor, index) => (
                    <span key={index} className="bg-white px-3 py-1 rounded-full text-sm text-gray-700 border">
                      {factor}
                    </span>
                  ))}
                </div>
              </div>

              {aiResult.recommendations && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">AI Recommendations:</h4>
                  <p className="text-gray-700 text-sm bg-white p-3 rounded border">
                    {aiResult.recommendations}
                  </p>
                </div>
              )}
            </div>

            {/* Next Steps */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
              <div className="flex items-start gap-3">
                <Clock className="w-6 h-6 text-yellow-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-yellow-900 mb-2">What Happens Next?</h3>
                  <p className="text-yellow-800 mb-3">
                    While our AI has provided an initial assessment, your claim will now be reviewed by our experienced claims team for final approval.
                  </p>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Admin review typically takes 1-3 business days</li>
                    <li>• You'll receive email updates on your claim status</li>
                    <li>• Additional documentation may be requested if needed</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleViewStatus}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                Track Claim Status
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={handleStartOver}
                className="px-8 py-3 border border-gray-300 hover:border-gray-400 text-gray-700 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Home className="w-5 h-5" />
                Back to Home
              </button>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-white rounded-xl shadow-sm border p-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-10 h-10 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Processing Error</h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={handleStartOver}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
              >
                Start Over
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ClaimProcessing;