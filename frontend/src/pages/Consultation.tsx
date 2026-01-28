import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Send, Loader, Sparkles } from 'lucide-react';
import api from '../api/client';

interface ConsultationStep {
  id?: string;
  step: number;
  data: Record<string, any>;
  completed: boolean;
}

const CONSULTATION_STEPS = [
  {
    step: 1,
    title: 'Project Overview',
    fields: [
      { name: 'projectType', label: 'Project Type', type: 'select', options: ['Web Application', 'Mobile App', 'API Service', 'E-commerce', 'Other'] },
      { name: 'targetAudience', label: 'Target Audience', type: 'text' },
      { name: 'timeline', label: 'Expected Timeline', type: 'text' },
    ],
  },
  {
    step: 2,
    title: 'Features & Requirements',
    fields: [
      { name: 'keyFeatures', label: 'Key Features', type: 'textarea' },
      { name: 'mustHave', label: 'Must-Have Features', type: 'textarea' },
      { name: 'niceToHave', label: 'Nice-to-Have Features', type: 'textarea' },
    ],
  },
  {
    step: 3,
    title: 'Technical Requirements',
    fields: [
      { name: 'preferredTech', label: 'Preferred Technologies', type: 'text' },
      { name: 'integrations', label: 'Third-party Integrations', type: 'text' },
      { name: 'hosting', label: 'Hosting Preferences', type: 'text' },
    ],
  },
  {
    step: 4,
    title: 'Design & Branding',
    fields: [
      { name: 'brandColors', label: 'Brand Colors', type: 'text' },
      { name: 'designStyle', label: 'Design Style', type: 'text' },
      { name: 'referenceSites', label: 'Reference Websites', type: 'textarea' },
    ],
  },
];

export default function Consultation() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(1);
  const [aiGuidance, setAiGuidance] = useState('');
  const [loadingGuidance, setLoadingGuidance] = useState(false);
  const [question, setQuestion] = useState('');

  const { data: project } = useQuery(
    ['project', id],
    async () => {
      const res = await api.get(`/projects/${id}`);
      return res.data;
    }
  );

  const { data: consultations } = useQuery<ConsultationStep[]>(
    ['consultations', id],
    async () => {
      const res = await api.get(`/consultations/project/${id}`);
      return res.data;
    }
  );

  const stepData = consultations?.find((c) => c.step === currentStep)?.data || {};
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: stepData,
  });

  // Load existing data into form
  useEffect(() => {
    if (stepData) {
      Object.keys(stepData).forEach((key) => {
        setValue(key, stepData[key]);
      });
    }
  }, [stepData, setValue]);

  const submitConsultation = useMutation(
    async (data: Record<string, any>) => {
      const res = await api.post('/consultations', {
        projectId: id,
        step: currentStep,
        data,
      });
      return res.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['consultations', id]);
        if (currentStep < CONSULTATION_STEPS.length) {
          setCurrentStep(currentStep + 1);
        } else {
          navigate(`/projects/${id}`);
        }
      },
    }
  );

  const fetchGuidance = async () => {
    if (!id || !project) return;
    setLoadingGuidance(true);
    try {
      const currentFormData = watch();
      const res = await api.post('/consultations/guidance', {
        projectId: id,
        step: currentStep,
        currentData: currentFormData,
        question: question || undefined,
      });
      setAiGuidance(res.data.guidance);
      setQuestion('');
    } catch (error) {
      console.error('Failed to fetch guidance:', error);
    } finally {
      setLoadingGuidance(false);
    }
  };

  const onSubmit = (data: Record<string, any>) => {
    submitConsultation.mutate(data);
  };

  const currentStepConfig = CONSULTATION_STEPS.find((s) => s.step === currentStep);

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <button
          onClick={() => navigate(`/projects/${id}`)}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Project
        </button>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Progress Bar */}
          <div className="bg-gray-50 px-6 py-4 border-b">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-medium text-gray-900">
                Step {currentStep} of {CONSULTATION_STEPS.length}: {currentStepConfig?.title}
              </h2>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${(currentStep / CONSULTATION_STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="px-6 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Section */}
              <div className="lg:col-span-2">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {currentStepConfig?.fields.map((field) => (
                    <div key={field.name}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {field.label}
                      </label>
                      {field.type === 'textarea' ? (
                        <textarea
                          {...register(field.name, { required: `${field.label} is required` })}
                          rows={4}
                          className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                          placeholder={`Enter ${field.label.toLowerCase()}...`}
                        />
                      ) : field.type === 'select' ? (
                        <select
                          {...register(field.name, { required: `${field.label} is required` })}
                          className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        >
                          <option value="">Select {field.label}</option>
                          {field.options?.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          {...register(field.name, { required: `${field.label} is required` })}
                          type="text"
                          className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                          placeholder={`Enter ${field.label.toLowerCase()}...`}
                        />
                      )}
                      {errors[field.name] && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors[field.name]?.message as string}
                        </p>
                      )}
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-4">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                      disabled={currentStep === 1}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <button
                      type="submit"
                      disabled={submitConsultation.isLoading}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {submitConsultation.isLoading ? (
                        <>
                          <Loader className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : currentStep === CONSULTATION_STEPS.length ? (
                        'Complete Consultation'
                      ) : (
                        'Next Step'
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* AI Guidance Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 sticky top-4">
                  <div className="flex items-center mb-3">
                    <Sparkles className="w-5 h-5 text-blue-600 mr-2" />
                    <h3 className="text-sm font-medium text-blue-900">AI Guidance</h3>
                  </div>
                  <div className="mb-4">
                    <textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask a question about this step..."
                      rows={2}
                      className="w-full border border-blue-300 rounded-md shadow-sm py-2 px-3 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button
                      onClick={fetchGuidance}
                      disabled={loadingGuidance}
                      className="mt-2 w-full inline-flex items-center justify-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                    >
                      {loadingGuidance ? (
                        <>
                          <Loader className="w-4 h-4 mr-2 animate-spin" />
                          Getting guidance...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Get Guidance
                        </>
                      )}
                    </button>
                  </div>
                  {aiGuidance && (
                    <div className="bg-white rounded-md p-3 text-sm text-gray-700 border border-blue-200">
                      {aiGuidance}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
