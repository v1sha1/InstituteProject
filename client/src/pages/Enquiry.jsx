import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Briefcase, Building2, Send, CheckCircle, BookOpen, UserCheck } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const ENQUIRY_TYPES = {
  student: 'student_enquiry',
  job: 'job_enquiry',
  company: 'cpny_enquiry'
};

const tabs = [
  { id: 'student', label: 'Student Enquiry', icon: GraduationCap, desc: 'Course se related koi bhi sawal pooch sakte hain' },
  { id: 'job', label: 'Job Enquiry', icon: Briefcase, desc: 'Job chahiye to apni details bhejein' },
  { id: 'company', label: 'Company Enquiry', icon: Building2, desc: 'Company ke liye employee chahiye to contact karein' }
];

const initialForms = {
  student: { name: '', phone: '', email: '', course: '', message: '' },
  job: { name: '', phone: '', email: '', position: '', message: '' },
  company: { companyName: '', name: '', phone: '', email: '', message: '' }
};

const Enquiry = () => {
  const [activeTab, setActiveTab] = useState('student');
  const [forms, setForms] = useState(initialForms);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get('/courses');
        if (response.data.success) {
          setCourses(response.data.data);
        }
      } catch (error) {
        console.error('Failed to load courses:', error);
      }
    };
    fetchCourses();
  }, []);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setErrors({});
    setSubmitted(false);
  };

  const handleChange = (field, value) => {
    setForms(prev => ({
      ...prev,
      [activeTab]: { ...prev[activeTab], [field]: value }
    }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const form = forms[activeTab];
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      newErrors.phone = 'Enter a valid 10-digit mobile number';
    }
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(form.email.trim())) {
      newErrors.email = 'Email is invalid';
    }
    if (activeTab === 'student' && !form.course) newErrors.course = 'Please select a course';
    if (activeTab === 'company' && !form.companyName.trim()) newErrors.companyName = 'Company name is required';
    if (!form.message.trim()) newErrors.message = 'Message is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    setSubmitting(true);
    try {
      const form = forms[activeTab];
      const payload = {
        name: form.name,
        phone: form.phone,
        email: form.email,
        message: form.message,
        type: ENQUIRY_TYPES[activeTab]
      };
      if (activeTab === 'student') payload.course = form.course;
      if (activeTab === 'job') payload.position = form.position;
      if (activeTab === 'company') payload.companyName = form.companyName;

      await api.post('/enquiries', payload);
      toast.success('Enquiry submitted successfully! We will contact you soon.');
      setForms(prev => ({ ...prev, [activeTab]: initialForms[activeTab] }));
      setSubmitted(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-4 py-3 rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-blue-400'
    }`;

  const errorText = (field) =>
    errors[field] ? <p className="text-red-500 text-xs mt-1">{errors[field]}</p> : null;

  const renderForm = () => {
    const form = forms[activeTab];

    if (activeTab === 'student') {
      return (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input type="text" value={form.name} onChange={(e) => handleChange('name', e.target.value)} className={inputClass('name')} placeholder="Your full name" />
            {errorText('name')}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
            <input type="tel" value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} className={inputClass('phone')} placeholder="10-digit mobile number" maxLength={10} />
            {errorText('phone')}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} className={inputClass('email')} placeholder="your@email.com" />
            {errorText('email')}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course Interested In *</label>
            <select value={form.course} onChange={(e) => handleChange('course', e.target.value)} className={inputClass('course')}>
              <option value="">Select a course</option>
              {courses.map((course) => (
                <option key={course._id} value={course.name}>{course.name}</option>
              ))}
            </select>
            {errorText('course')}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Enquiry *</label>
            <textarea value={form.message} onChange={(e) => handleChange('message', e.target.value)} className={`${inputClass('message')} h-28 resize-none`} placeholder="Fees, timing, eligibility ya koi bhi sawal..." />
            {errorText('message')}
          </div>
        </>
      );
    }

    if (activeTab === 'job') {
      return (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input type="text" value={form.name} onChange={(e) => handleChange('name', e.target.value)} className={inputClass('name')} placeholder="Your full name" />
            {errorText('name')}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
            <input type="tel" value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} className={inputClass('phone')} placeholder="10-digit mobile number" maxLength={10} />
            {errorText('phone')}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} className={inputClass('email')} placeholder="your@email.com" />
            {errorText('email')}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Position / Skills *</label>
            <input type="text" value={form.position} onChange={(e) => handleChange('position', e.target.value)} className={inputClass('position')} placeholder="e.g. Tally Operator, Computer Operator, Web Developer" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Enquiry *</label>
            <textarea value={form.message} onChange={(e) => handleChange('message', e.target.value)} className={`${inputClass('message')} h-28 resize-none`} placeholder="Job ke liye apni qualification, experience aur requirement batayein..." />
            {errorText('message')}
          </div>
        </>
      );
    }

    return (
      <>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
          <input type="text" value={form.companyName} onChange={(e) => handleChange('companyName', e.target.value)} className={inputClass('companyName')} placeholder="Apni company ka naam" />
          {errorText('companyName')}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person Name *</label>
          <input type="text" value={form.name} onChange={(e) => handleChange('name', e.target.value)} className={inputClass('name')} placeholder="Contact person ka naam" />
          {errorText('name')}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
          <input type="tel" value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} className={inputClass('phone')} placeholder="10-digit mobile number" maxLength={10} />
          {errorText('phone')}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
          <input type="email" value={form.email} onChange={(e) => handleChange('email', e.target.value)} className={inputClass('email')} placeholder="company@email.com" />
          {errorText('email')}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Employee Requirement *</label>
          <textarea value={form.message} onChange={(e) => handleChange('message', e.target.value)} className={`${inputClass('message')} h-28 resize-none`} placeholder="Kitne employees chahiye, kis field mein, qualification kya honi chahiye..." />
          {errorText('message')}
        </div>
      </>
    );
  };

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-900 to-blue-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Enquiry</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Course, job ya company placement ke liye enquiry karein — hum aapse jald contact karenge
            </p>
          </motion.div>
        </div>
      </section>

      {/* Tabs */}
      <section className="section bg-gradient-to-br from-blue-50 to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`p-6 rounded-2xl text-left transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-xl scale-105'
                    : 'bg-white text-gray-700 shadow-lg hover:shadow-xl'
                }`}
              >
                <tab.icon className={`w-8 h-8 mb-3 ${activeTab === tab.id ? 'text-white' : 'text-blue-600'}`} />
                <h3 className="font-bold text-lg">{tab.label}</h3>
                <p className={`text-sm mt-1 ${activeTab === tab.id ? 'text-blue-100' : 'text-gray-500'}`}>
                  {tab.desc}
                </p>
              </button>
            ))}
          </div>

          {/* Form */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-2xl p-8 md:p-10"
          >
            {submitted ? (
              <div className="text-center py-10">
                <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Enquiry Submitted!</h3>
                <p className="text-gray-600 mb-8">
                  Aapki enquiry successfully receive ho gayi hai. Hamari team jald aapse contact karegi.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="btn-primary"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {activeTab === 'student' && (
                  <div className="flex items-center space-x-2 mb-2 text-blue-700">
                    <BookOpen className="w-5 h-5" />
                    <span className="font-semibold">Student Course Enquiry</span>
                  </div>
                )}
                {activeTab === 'job' && (
                  <div className="flex items-center space-x-2 mb-2 text-blue-700">
                    <UserCheck className="w-5 h-5" />
                    <span className="font-semibold">Job Enquiry</span>
                  </div>
                )}
                {activeTab === 'company' && (
                  <div className="flex items-center space-x-2 mb-2 text-blue-700">
                    <Building2 className="w-5 h-5" />
                    <span className="font-semibold">Company / Placement Enquiry</span>
                  </div>
                )}
                {renderForm()}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full btn-primary flex items-center justify-center space-x-2 py-4 text-lg disabled:opacity-60"
                >
                  <Send className="w-5 h-5" />
                  <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Enquiry;
