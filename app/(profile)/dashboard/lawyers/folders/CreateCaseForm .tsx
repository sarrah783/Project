'use client'
import { useEffect, useState } from 'react';
import { getAllLegalmatters, getAllParticipants } from '@/lib/admin';
import { createCase, getAllClients } from '@/lib/lawyer';
import { getLawyers } from '@/lib/user';
import { getSession } from '@/lib/session';
import { useRouter } from 'next/navigation';
import { CaseType } from '@/lib/zod';
interface CreateCaseFormProps {
    onSuccess: () => void;
    onCancel: () => void;
  }
interface LegalMatter {
  id: string;
  name: string;
}

export type Client = {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  cin: string;
  dateOfBirth: string;
  address: string;
  profession: string;
  userId: string;
}

export type Lawyer = {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  documents: string[];
  website: string;
  licensecode: string;
  status: string;
}

interface Participant {
  id: string;
  name: string;
}

const CreateCaseForm  = ({ onSuccess, onCancel }: CreateCaseFormProps) => {
  const router = useRouter();
  const [legalMatters, setLegalMatters] = useState<LegalMatter[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lawyerId, setLawyerId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    numbercase: '',
    title: '',
    description: '',
    legalMatterName: '',
    type: 'CONTENTIOUS' as CaseType,
    intervention: '',
    priority: 'medium',
    clientEmail: '',
    lawyeradvEmail: '',
    clientadvEmail: '',
    participants: [] as string[],
  });

  useEffect(() => {
    const initializeData = async () => {
      try {
        const sessionData = await getSession();
        if (sessionData) {
          const [matters, clientList, lawyerList, participantList] = await Promise.all([
            getAllLegalmatters(),
            getAllClients(sessionData.user.id || ''),
            getLawyers(),
            getAllParticipants()
          ]);
          setLawyerId(sessionData.user.id);
          setLegalMatters(matters);
          setClients(clientList);
          setLawyers(lawyerList);
          setParticipants(participantList);
        }
      } catch (err) {
        setError('Failed to load form data');
        console.error('Error:', err);
      }
    };

    initializeData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
 
      if (name === 'type' && value === 'JURIDICAL') {
        newData.lawyeradvEmail = '';
        newData.clientadvEmail = '';
      }
      return newData;
    });
  };

  const handleParticipantChange = (participantId: string) => {
    setFormData(prev => {
      const newParticipants = prev.participants.includes(participantId)
        ? prev.participants.filter(id => id !== participantId)
        : [...prev.participants, participantId];
      return { ...prev, participants: newParticipants };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
  
    try {
      if (!lawyerId) throw new Error("Lawyer ID not found");
  
      if (!formData.title || !formData.legalMatterName || !formData.clientEmail || !formData.numbercase) {
        throw new Error('Title, case number, legal matter and client are required');
      }
  
      await createCase(lawyerId, {
        numbercase: formData.numbercase,
        title: formData.title,
        description: formData.description,
        legalMatterName: formData.legalMatterName,
        type: formData.type,
        intervention: formData.intervention,
        priority: formData.priority,
        clientEmail: formData.clientEmail,
        lawyeradvEmail: formData.type === 'CONTENTIOUS' ? formData.lawyeradvEmail : undefined,
        clientadvEmail: formData.type === 'CONTENTIOUS' ? formData.clientadvEmail : undefined,
        participants: formData.participants,
      });

      onSuccess(); 
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create case');
      console.error('Error creating case:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error) return <div className="p-4 text-red-500 text-center">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6">Create New Case</h1>
      
      {formError && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Case Number *
            </label>
            <input
              type="text"
              name="numbercase"
              value={formData.numbercase}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Case Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Legal Matter *
            </label>
            <select
              name="legalMatterName"
              value={formData.legalMatterName}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            >
              <option value="">Select a legal matter</option>
              {legalMatters.map(matter => (
                <option key={matter.id} value={matter.name}>
                  {matter.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Case Type *
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            >
              <option value="CONTENTIOUS">Contentious</option>
              <option value="JURIDICAL">Juridical</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full p-2 border rounded"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client *
            </label>
            <select
              name="clientEmail"
              value={formData.clientEmail}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            >
              <option value="">Select a client</option>
              {clients.map(client => (
                <option key={client.id} value={client.email}>
                  {client.firstname} {client.lastname} ({client.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Adverse Lawyer
            </label>
            <select
              name="lawyeradvEmail"
              value={formData.lawyeradvEmail}
              onChange={handleChange}
              className={`w-full p-2 border rounded ${
                formData.type === 'JURIDICAL' ? 'bg-gray-100 cursor-not-allowed' : ''
              }`}
              disabled={formData.type === 'JURIDICAL'}
            >
              <option value="">Select a lawyer</option>
              {lawyers.map(lawyer => (
                <option key={lawyer.id} value={lawyer.email}>
                  {lawyer.firstname} {lawyer.lastname} ({lawyer.licensecode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Adverse Client (Co-client)
            </label>
            <select
              name="clientadvEmail"
              value={formData.clientadvEmail}
              onChange={handleChange}
              className={`w-full p-2 border rounded ${
                formData.type === 'JURIDICAL' ? 'bg-gray-100 cursor-not-allowed' : ''
              }`}
              disabled={formData.type === 'JURIDICAL'}
            >
              <option value="">Select a co-client</option>
              {clients.map(client => (
                <option key={client.id} value={client.email}>
                  {client.firstname} {client.lastname}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Intervention Details
          </label>
          <input
            type="text"
            name="intervention"
            value={formData.intervention}
            onChange={handleChange}
            className="w-full p-2 border rounded"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Participants
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {participants.map(participant => (
              <div key={participant.id} className="flex items-center">
                <input
                  type="checkbox"
                  id={`participant-${participant.id}`}
                  checked={formData.participants.includes(participant.id)}
                  onChange={() => handleParticipantChange(participant.id)}
                  className="mr-2"
                />
                <label htmlFor={`participant-${participant.id}`}>
                  {participant.name}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-300"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Case'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCaseForm;