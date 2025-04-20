'use client';
import React, { useState, useEffect } from 'react';
import { BACKEND_URL } from '@/lib/constants';
import { getSession } from '@/lib/session';
import { getprofile, updateLawyerProfile } from '@/lib/lawyer';
import { Upload, Loader2, User } from 'lucide-react';
import { getcategories } from '@/lib/admin';

interface Category {
  id: string;
  name: string;
}

interface LawyerProfileData {
  description: string;
  website: string;
  licenseNumber: string;
  experience: number;
  categoryId: string; // Changé pour être obligatoire
}

const UpdateLawyerProfile = () => {
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    description: '',
    website: '',
    licenseNumber: '',
    experience: 0,
    categoryName: ''
  });
  
  const [image, setImage] = useState<File | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [loading, setLoading] = useState({
    profile: true,
    submitting: false
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [lawyerId, setLawyerId] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(prev => ({ ...prev, profile: true }));
        setError('');

        const categories = await getcategories();
        setCategories(categories);

        const session = await getSession();
        if (!session?.user?.id) {
          throw new Error('Authentication required');
        }

        const profile = await getprofile();
        
        if (!profile) {
          throw new Error('Profile not found');
        }

        setLawyerId(profile.id);

        const currentCategory = categories.find(c => c.id === profile.categoryId);
        if (!currentCategory) {
          throw new Error('Current category not found');
        }
        
        setFormData({
          firstname: profile.user?.firstname ?? '',
          lastname: profile.user?.lastname ?? '',
          email: profile.user?.email ?? '',
          phone: profile.user?.phone ?? '',
          description: profile.description ?? '',
          website: profile.website ?? '',
          licenseNumber: profile.licenseNumber ?? '',
          experience: profile.experience ?? 0,
          categoryName: currentCategory.name
        });

        if (profile.user?.image) {
          const imageUrl = profile.user.image.startsWith('http') 
            ? profile.user.image 
            : `${BACKEND_URL}${profile.user.image}`;
          setCurrentImageUrl(imageUrl);
        }
      } catch (err) {
        console.error('Initialization error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(prev => ({ ...prev, profile: false }));
      }
    };

    fetchInitialData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'experience' ? parseInt(value) || 0 : value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      if (!file.type.match('image/(jpeg|png|jpg)')) {
        setError('Only JPEG/PNG images are allowed');
        return;
      }
      
      setImage(file);
      setError('');

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCurrentImageUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(prev => ({ ...prev, submitting: true }));
    setError('');
    setSuccess('');

    try {
      const { firstname, lastname, email, phone, categoryName, ...lawyerData } = formData;
      
      const selectedCategory = categories.find(c => c.name === categoryName);
      if (!selectedCategory) {
        throw new Error('Please select a valid specialization');
      }

      const updateData: LawyerProfileData = {
        ...lawyerData,
        categoryId: selectedCategory.id
      };

      await updateLawyerProfile(
        lawyerId,
        { firstname, lastname, email, phone },
        updateData,
        image || undefined
      );
      
      setSuccess('Profile updated successfully!');
      setTimeout(() => window.location.reload(), 2000);
    } catch (err) {
      console.error('Update error:', err);
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setLoading(prev => ({ ...prev, submitting: false }));
    }
  };

  if (loading.profile) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin h-12 w-12 text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Update Profile</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage your professional information</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg border border-red-200">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-100 text-green-700 rounded-lg border border-green-200">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information Section */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
            
            <div className="flex flex-col items-center mb-6">
              <div className="relative">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow">
                  {currentImageUrl ? (
                    <img 
                      src={currentImageUrl} 
                      alt="Profile"
                      className="w-full h-full object-cover"
                      onError={() => setCurrentImageUrl('')}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <User className="h-16 w-16 text-gray-400" />
                    </div>
                  )}
                </div>
                <label className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700">
                  <Upload className="h-5 w-5" />
                  <input type="file" onChange={handleImageChange} className="hidden" accept="image/*" />
                </label>
              </div>
            </div>

            <div className="space-y-4">
              {['firstname', 'lastname', 'email', 'phone'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium capitalize mb-1">{field}</label>
                  <input
                    type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
                    name={field}
                    value={formData[field as keyof typeof formData]}
                    onChange={handleChange}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                    required={['firstname', 'lastname', 'email'].includes(field)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Professional Information Section */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Professional Information</h2>
            
            <div className="space-y-4">
              {['licenseNumber', 'website'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium capitalize mb-1">
                    {field.replace(/([A-Z])/g, ' $1').trim()}
                  </label>
                  <input
                    type={field === 'website' ? 'url' : 'text'}
                    name={field}
                    value={formData[field as keyof typeof formData]}
                    onChange={handleChange}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                    placeholder={field === 'website' ? 'https://example.com' : ''}
                  />
                </div>
              ))}

              {/* Sélecteur de catégorie */}
              <div>
                <label className="block text-sm font-medium mb-1">Specialization</label>
                <select
                  name="categoryName"
                  value={formData.categoryName}
                  onChange={handleChange}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a specialization</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Experience (years)</label>
                <input
                  type="number"
                  name="experience"
                  min="0"
                  value={formData.experience}
                  onChange={handleChange}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading.submitting}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading.submitting ? (
              <>
                <Loader2 className="animate-spin h-4 w-4" />
                Updating...
              </>
            ) : 'Update Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateLawyerProfile;