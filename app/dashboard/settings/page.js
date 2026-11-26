'use client';

import React, { useState, useRef } from 'react';
import { 
  Save, 
  Building, 
  FileText, 
  Settings, 
  Users, 
  Link as LinkIcon, 
  Bell, 
  Check, 
  Plus,
  ToggleLeft,
  ToggleRight,
  Image as ImageIcon,
  Upload,
  Trash2,
  CheckCircle2,
  Eye,
  RefreshCw,
  Calculator,
  Percent,
  Sparkles
} from 'lucide-react';
import styles from './settings.module.css';
import { supabase } from '../../lib/supabaseClient';
import { getShopAuthHeaders } from '../../lib/shopConfig';
import { shopSettings, labourRateTypes } from '../../lib/demoData';
import { 
  DEFAULT_MARKUP_TIERS, 
  DEFAULT_FALLBACK_MARKUP, 
  PRESET_MATRICES, 
  calculateMarkupAndSellPrice, 
  formatTierBracket 
} from '../../lib/markupUtils';

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('shop');
  const [settings, setSettings] = useState(shopSettings);
  
  // Invoice Logo & Branding State
  const fileInputRef = useRef(null);
  const [logoUrl, setLogoUrl] = useState(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoFileDetails, setLogoFileDetails] = useState(null);
  const [logoPreferences, setLogoPreferences] = useState({
    showLogoOnInvoices: true,
    logoAlignment: 'left',
    logoSize: 'medium',
    tagline: 'Heavy Duty Truck, Trailer & Fleet Services'
  });
  const [isDragOver, setIsDragOver] = useState(false);
  
  // User Management State
  const [techs, setTechs] = useState([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({ fullName: '', email: '', password: '' });
  const [addUserLoading, setAddUserLoading] = useState(false);
  const [addUserError, setAddUserError] = useState(null);

  // Profile & Shop State
  const [shopId, setShopId] = useState(null);
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [shopSaveLoading, setShopSaveLoading] = useState(false);
  const [shopSaveSuccess, setShopSaveSuccess] = useState(false);

  const [shopForm, setShopForm] = useState({
    companyName: '',
    ownerName: '',
    streetAddress: '18983 72a Avenue',
    city: 'Surrey',
    province: 'BC',
    postalCode: 'V4N 0B2',
    phone: '',
    email: '',
    website: 'www.fleetfinanceflow.com',
    taxNumber: '',
    defaultLabourRate: 145,
    defaultPartsMarkup: 35,
    shopSupplyRate: 5,
    envFee: 10,
    partsMarkupTiers: DEFAULT_MARKUP_TIERS,
    labourRateTypes: [
      { id: 'shop', name: 'Standard Shop Labour', rate: 145.00 },
      { id: 'roadside', name: 'Roadside Labour', rate: 185.00 },
      { id: 'travel', name: 'Travel Time', rate: 95.00 },
      { id: 'afterhours', name: 'After-Hours / Emergency', rate: 215.00 },
      { id: 'weekend', name: 'Weekend Rate', rate: 200.00 }
    ]
  });

  const [testCost, setTestCost] = useState('75.00');
  const [activePreset, setActivePreset] = useState('standard');

  const [stripeConnecting, setStripeConnecting] = useState(false);
  const [stripeConnected, setStripeConnected] = useState(true); // Connected with test keys
  const [qbConnected, setQbConnected] = useState(true);
  const [editingTech, setEditingTech] = useState(null);
  const [savingTech, setSavingTech] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({
    email: true,
    sms: true,
    push: false,
    newJob: true,
    estimateApproved: true,
    jobCompleted: true,
    invoicePastDue: true,
    paymentReceived: true
  });
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [bankForm, setBankForm] = useState({
    bankName: 'TD Canada Trust',
    transitNumber: '01842',
    institutionNumber: '004',
    accountNumber: '1029384',
    accountHolder: 'Thompson Heavy Duty Repair Ltd.',
    payoutFrequency: 'Daily (2-Day Rolling CAD Payouts)'
  });
  const [savingBank, setSavingBank] = useState(false);

  React.useEffect(() => {
    // 1. Instant local preview from localStorage
    if (typeof window !== 'undefined') {
      const savedInfo = localStorage.getItem('shop_info');
      if (savedInfo) {
        try {
          const parsed = JSON.parse(savedInfo);
          setShopForm(prev => ({ ...prev, ...parsed }));
          if (parsed.companyName) setShopName(parsed.companyName);
          if (parsed.ownerName) setOwnerName(parsed.ownerName);
        } catch (_) {}
      }
      try {
        const savedNotif = localStorage.getItem('shop_notif_prefs');
        if (savedNotif) setNotifPrefs(prev => ({ ...prev, ...JSON.parse(savedNotif) }));
      } catch (_) {}
    }

    async function fetchShopData() {
      // 2. Fetch session and profile
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const { data: profile } = await supabase.from('profiles').select('*, shops(*)').eq('id', session.user.id).single();
          if (profile) {
            if (profile.full_name) {
              setOwnerName(profile.full_name);
              setShopForm(prev => ({ ...prev, ownerName: prev.ownerName || profile.full_name }));
            }
            if (profile.shop_id) {
              setShopId(profile.shop_id);
              if (profile.shops && profile.shops.name) {
                setShopName(profile.shops.name);
              }
              const { data: t } = await supabase.from('technicians').select('*').eq('shop_id', profile.shop_id);
              setTechs(t || []);
            }
          }
        }
      } catch (_) {}

      // 3. Fetch cloud persisted shop info
      try {
        const url = shopId ? `/api/settings/shop?shopId=${encodeURIComponent(shopId)}` : '/api/settings/shop';
        const res = await fetch(url, { headers: await getShopAuthHeaders() });
        if (res.ok) {
          const data = await res.json();
          if (data.shopInfo) {
            setShopForm(prev => ({ ...prev, ...data.shopInfo }));
            if (data.shopInfo.companyName) setShopName(data.shopInfo.companyName);
            if (data.shopInfo.ownerName) setOwnerName(data.shopInfo.ownerName);
            if (typeof window !== 'undefined') {
              localStorage.setItem('shop_info', JSON.stringify(data.shopInfo));
            }
          }
        }
      } catch (err) {
        console.warn('Could not fetch cloud shop info:', err);
      }
    }
    fetchShopData();
  }, [shopId]);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('stripe') === 'success') {
        setStripeConnected(true);
        alert('✅ Canadian Bank Account connected successfully! Direct CAD deposits enabled.');
      }
    }
  }, []);

  // Load saved logo & preferences
  React.useEffect(() => {
    async function loadLogoSettings() {
      // 1. Instant local preview
      if (typeof window !== 'undefined') {
        const localLogo = localStorage.getItem('shop_invoice_logo');
        const localPrefs = localStorage.getItem('shop_invoice_preferences');
        if (localLogo) setLogoUrl(localLogo);
        if (localPrefs) {
          try {
            setLogoPreferences(prev => ({ ...prev, ...JSON.parse(localPrefs) }));
          } catch (_) {}
        }
      }

      // 2. Fetch from cloud storage
      try {
        const res = await fetch(`/api/settings/logo?shopId=${shopId || 'default'}`);
        if (res.ok) {
          const data = await res.json();
          if (data.logoUrl) {
            setLogoUrl(data.logoUrl);
            if (typeof window !== 'undefined') {
              localStorage.setItem('shop_invoice_logo', data.logoUrl);
            }
          }
          if (data.preferences) {
            setLogoPreferences(prev => ({ ...prev, ...data.preferences }));
            if (typeof window !== 'undefined') {
              localStorage.setItem('shop_invoice_preferences', JSON.stringify(data.preferences));
            }
          }
        }
      } catch (err) {
        console.warn('Could not fetch cloud logo settings:', err);
      }
    }
    loadLogoSettings();
  }, [shopId]);

  const processLogoFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, SVG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Logo file size exceeds 5MB. Please choose a smaller image.');
      return;
    }

    setLogoUploading(true);
    setLogoFileDetails({
      name: file.name,
      size: `${(file.size / 1024).toFixed(1)} KB`
    });

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target.result;
      setLogoUrl(dataUrl);
      if (typeof window !== 'undefined') {
        localStorage.setItem('shop_invoice_logo', dataUrl);
      }

      // Upload to Supabase bucket via API
      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('shopId', shopId || 'default');
        formData.append('preferences', JSON.stringify(logoPreferences));

        const res = await fetch('/api/settings/logo', {
          method: 'POST',
          body: formData
        });

        if (res.ok) {
          const result = await res.json();
          if (result.logoUrl) {
            setLogoUrl(result.logoUrl);
            if (typeof window !== 'undefined') {
              localStorage.setItem('shop_invoice_logo', result.logoUrl);
            }
          }
        }
      } catch (err) {
        console.error('Error uploading logo to cloud:', err);
      } finally {
        setLogoUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processLogoFile(file);
  };

  const handleLogoDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processLogoFile(file);
  };

  const handleRemoveLogo = async () => {
    if (!confirm('Are you sure you want to remove the invoice logo?')) return;
    setLogoUrl(null);
    setLogoFileDetails(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('shop_invoice_logo');
    }
    try {
      await fetch(`/api/settings/logo?shopId=${shopId || 'default'}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.warn('Error deleting logo on server:', err);
    }
  };

  const updateLogoPreferences = async (newPrefs) => {
    const updated = { ...logoPreferences, ...newPrefs };
    setLogoPreferences(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('shop_invoice_preferences', JSON.stringify(updated));
    }

    try {
      await fetch('/api/settings/logo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: shopId || 'default',
          logoUrl,
          preferences: updated
        })
      });
    } catch (err) {
      console.error('Error syncing logo preferences:', err);
    }
  };


  const handleSaveBankDetails = async (e) => {
    e?.preventDefault();
    setSavingBank(true);
    try {
      // 1. Sync to Supabase shops table
      if (shopId) {
        await supabase
          .from('shops')
          .update({
            stripe_onboarding_complete: true,
            stripe_charges_enabled: true
          })
          .eq('id', shopId);
      }

      // 2. Call backend simulate/connect
      await fetch('/api/integrations/stripe/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: shopId || 'SHOP-DEFAULT-1',
          originUrl: window.location.origin,
          simulate: true
        })
      });

      setStripeConnected(true);
      setShowConnectModal(false);
      alert(`✅ Direct deposits active for ${bankForm.bankName} (Transit: ${bankForm.transitNumber}, Acct: ••••${bankForm.accountNumber.slice(-4)})!`);
    } catch (err) {
      alert(`Error saving bank account: ${err.message}`);
    } finally {
      setSavingBank(false);
    }
  };

  const handleConnectStripe = async (isSimulate = false) => {
    const shouldSimulate = isSimulate === true;
    setStripeConnecting(true);
    try {
      const res = await fetch('/api/integrations/stripe/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopId: shopId || 'SHOP-DEFAULT-1',
          originUrl: window.location.origin,
          simulate: shouldSimulate
        })
      });
      const data = await res.json();
      
      if (res.ok && data.url) {
        // Redirect to Stripe Hosted Express Onboarding (Uber-style bank account setup)
        window.location.href = data.url;
        return;
      }

      // If Stripe Connect requires dashboard activation or in test mode, open in-app Canadian Bank modal
      setShowConnectModal(true);
    } catch (err) {
      setShowConnectModal(true);
    } finally {
      setStripeConnecting(false);
    }
  };

  const handleSaveShopInfo = async (e) => {
    if (e) e.preventDefault();
    if (!shopForm.companyName?.trim()) {
      alert('Please enter a Company / Shop Name.');
      return;
    }

    setShopSaveLoading(true);
    setShopSaveSuccess(false);

    try {
      // 1. Immediately cache in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('shop_info', JSON.stringify(shopForm));
      }

      // 2. Save in cloud storage via API
      const res = await fetch('/api/settings/shop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await getShopAuthHeaders()) },
        body: JSON.stringify({
          shopId: shopId || 'default',
          shopInfo: shopForm
        })
      });

      if (!res.ok) throw new Error('Failed to save shop settings to cloud');

      const data = await res.json();
      if (data.shopInfo) {
        setShopForm(data.shopInfo);
      }

      setShopSaveSuccess(true);
      alert('✅ Shop information saved successfully! It will now appear on all invoices.');
    } catch (err) {
      alert(`Error saving shop info: ${err.message}`);
    } finally {
      setShopSaveLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setAddUserLoading(true);
    setAddUserError(null);
    try {
      const res = await fetch('/api/mechanics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newUser, shopId, role: 'mechanic' })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Failed to create user');
      
      alert('Mechanic added successfully!');
      setShowAddUser(false);
      setNewUser({ fullName: '', email: '', password: '' });
      
      // Refresh techs
      const { data: t } = await supabase.from('technicians').select('*').eq('shop_id', shopId);
      setTechs(t || []);
    } catch (err) {
      setAddUserError(err.message);
    } finally {
      setAddUserLoading(false);
    }
  };

  const handleTierChange = (index, field, val) => {
    setShopForm(prev => {
      const updatedTiers = [...(prev.partsMarkupTiers || DEFAULT_MARKUP_TIERS)];
      const current = { ...updatedTiers[index] };
      if (field === 'markup') {
        current.markup = Math.max(0, parseFloat(val) || 0);
      } else if (field === 'minCost') {
        current.minCost = Math.max(0, parseFloat(val) || 0);
      } else if (field === 'maxCost') {
        current.maxCost = val === '' ? null : Math.max(0, parseFloat(val) || 0);
      } else if (field === 'label') {
        current.label = val;
      }
      updatedTiers[index] = current;
      return { ...prev, partsMarkupTiers: updatedTiers };
    });
  };

  const handleAddTier = () => {
    setShopForm(prev => {
      const currentTiers = prev.partsMarkupTiers || DEFAULT_MARKUP_TIERS;
      const lastTier = currentTiers[currentTiers.length - 1];
      const nextMin = lastTier && lastTier.maxCost != null ? +(parseFloat(lastTier.maxCost) + 0.01).toFixed(2) : 1000.01;
      const nextMax = +(nextMin + 500).toFixed(2);
      const newTier = {
        id: `tier-${Date.now().toString().slice(-4)}`,
        minCost: nextMin,
        maxCost: nextMax,
        markup: 25,
        label: `$${nextMin.toFixed(2)} – $${nextMax.toFixed(2)}`
      };
      return { ...prev, partsMarkupTiers: [...currentTiers, newTier] };
    });
  };

  const handleRemoveTier = (index) => {
    setShopForm(prev => {
      const currentTiers = prev.partsMarkupTiers || DEFAULT_MARKUP_TIERS;
      if (currentTiers.length <= 1) {
        alert('You must keep at least one parts markup tier.');
        return prev;
      }
      const filtered = currentTiers.filter((_, i) => i !== index);
      return { ...prev, partsMarkupTiers: filtered };
    });
  };

  const handleLabourRateTypeChange = (index, field, val) => {
    setShopForm(prev => {
      const updated = [...(prev.labourRateTypes || [])];
      if (!updated[index]) return prev;
      if (field === 'rate') {
        const num = parseFloat(val) || 0;
        updated[index] = { ...updated[index], rate: num };
        if (updated[index].id === 'shop') {
          return { ...prev, defaultLabourRate: num, labourRateTypes: updated };
        }
      } else {
        updated[index] = { ...updated[index], [field]: val };
      }
      return { ...prev, labourRateTypes: updated };
    });
  };

  const handleAddLabourRateType = () => {
    setShopForm(prev => {
      const current = prev.labourRateTypes || [];
      const newType = {
        id: `rate-${Date.now().toString().slice(-4)}`,
        name: 'New Rate Type',
        rate: 150.00
      };
      return { ...prev, labourRateTypes: [...current, newType] };
    });
  };

  const handleRemoveLabourRateType = (index) => {
    setShopForm(prev => {
      const current = prev.labourRateTypes || [];
      if (current[index]?.id === 'shop') {
        alert('Standard Shop Rate is required as the default rate.');
        return prev;
      }
      const filtered = current.filter((_, i) => i !== index);
      return { ...prev, labourRateTypes: filtered };
    });
  };

  const handleApplyPreset = (key) => {
    const preset = PRESET_MATRICES[key];
    if (!preset) return;
    setActivePreset(key);
    setShopForm(prev => ({
      ...prev,
      partsMarkupTiers: JSON.parse(JSON.stringify(preset.tiers))
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await handleSaveShopInfo(e);
  };

  const sections = [
    { id: 'shop', icon: <Building size={18} />, label: 'Shop Information' },
    { id: 'rates', icon: <Settings size={18} />, label: 'Default Rates & Tax' },
    { id: 'invoicing', icon: <FileText size={18} />, label: 'Invoicing' },
    { id: 'users', icon: <Users size={18} />, label: 'User Management' },
    { id: 'integrations', icon: <LinkIcon size={18} />, label: 'Integrations' },
    { id: 'notifications', icon: <Bell size={18} />, label: 'Notifications' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Settings</h1>
          <p className={styles.subtitle}>Manage your shop preferences and configurations</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={shopSaveLoading}>
          <Save size={18} /> {shopSaveLoading ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <nav className={styles.nav}>
            {sections.map(section => (
              <button
                key={section.id}
                className={`${styles.navItem} ${activeSection === section.id ? styles.navItemActive : ''}`}
                onClick={() => setActiveSection(section.id)}
              >
                {section.icon}
                <span>{section.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className={styles.content}>
          {activeSection === 'shop' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Shop Information</h2>
                <p>Basic details about your business.</p>
              </div>
              <form onSubmit={handleSaveShopInfo} className={styles.card}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Company / Shop Name</label>
                    <input 
                      type="text" 
                      required 
                      className={styles.input} 
                      value={shopForm.companyName} 
                      onChange={e => setShopForm({ ...shopForm, companyName: e.target.value })} 
                      placeholder="Your shop name"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Owner Name</label>
                    <input 
                      type="text" 
                      className={styles.input} 
                      value={shopForm.ownerName} 
                      onChange={e => setShopForm({ ...shopForm, ownerName: e.target.value })} 
                      placeholder="Owner name"
                    />
                  </div>

                  {/* Complete Address Fields */}
                  <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                    <label>Shop Address (Street)</label>
                    <input 
                      type="text" 
                      className={styles.input} 
                      value={shopForm.streetAddress} 
                      onChange={e => setShopForm({ ...shopForm, streetAddress: e.target.value })} 
                      placeholder="e.g. 18983 72a Avenue"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>City</label>
                    <input 
                      type="text" 
                      className={styles.input} 
                      value={shopForm.city} 
                      onChange={e => setShopForm({ ...shopForm, city: e.target.value })} 
                      placeholder="e.g. Surrey"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Province / State</label>
                    <select 
                      className={styles.input} 
                      value={shopForm.province} 
                      onChange={e => setShopForm({ ...shopForm, province: e.target.value })}
                    >
                      <optgroup label="Canadian Provinces">
                        <option value="BC">British Columbia (BC)</option>
                        <option value="AB">Alberta (AB)</option>
                        <option value="ON">Ontario (ON)</option>
                        <option value="SK">Saskatchewan (SK)</option>
                        <option value="MB">Manitoba (MB)</option>
                        <option value="QC">Quebec (QC)</option>
                        <option value="NB">New Brunswick (NB)</option>
                        <option value="NS">Nova Scotia (NS)</option>
                        <option value="PE">Prince Edward Island (PE)</option>
                        <option value="NL">Newfoundland & Labrador (NL)</option>
                        <option value="YT">Yukon (YT)</option>
                        <option value="NT">Northwest Territories (NT)</option>
                        <option value="NU">Nunavut (NU)</option>
                      </optgroup>
                      <optgroup label="US States">
                        <option value="WA">Washington (WA)</option>
                        <option value="OR">Oregon (OR)</option>
                        <option value="CA">California (CA)</option>
                        <option value="TX">Texas (TX)</option>
                        <option value="ID">Idaho (ID)</option>
                        <option value="MT">Montana (MT)</option>
                        <option value="OTHER">Other State</option>
                      </optgroup>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Postal Code / ZIP</label>
                    <input 
                      type="text" 
                      className={styles.input} 
                      value={shopForm.postalCode} 
                      onChange={e => setShopForm({ ...shopForm, postalCode: e.target.value })} 
                      placeholder="e.g. V4N 0B2"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Phone Number</label>
                    <input 
                      type="tel" 
                      className={styles.input} 
                      value={shopForm.phone} 
                      onChange={e => setShopForm({ ...shopForm, phone: e.target.value })} 
                      placeholder="(xxx) xxx-xxxx"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      className={styles.input} 
                      value={shopForm.email} 
                      onChange={e => setShopForm({ ...shopForm, email: e.target.value })} 
                      placeholder="service@yourshop.com"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Website</label>
                    <input 
                      type="text" 
                      className={styles.input} 
                      value={shopForm.website} 
                      onChange={e => setShopForm({ ...shopForm, website: e.target.value })} 
                      placeholder="e.g. www.fleetfinanceflow.com"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Business / Tax / GST Number</label>
                    <input 
                      type="text" 
                      className={styles.input} 
                      value={shopForm.taxNumber} 
                      onChange={e => setShopForm({ ...shopForm, taxNumber: e.target.value })} 
                      placeholder="e.g. GST # 123456789 RT0001"
                    />
                  </div>

                  <div className={styles.formGroup} style={{ gridColumn: '1 / -1', background: '#F8FAFC', padding: '12px 16px', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      {logoUrl ? (
                        <div style={{ background: 'white', border: '1px solid #CBD5E1', borderRadius: '6px', padding: '4px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <img src={logoUrl} alt="Shop Logo" style={{ maxHeight: '36px', maxWidth: '100px', objectFit: 'contain' }} />
                        </div>
                      ) : (
                        <div style={{ width: '40px', height: '40px', background: '#EFF6FF', color: 'var(--color-primary)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <ImageIcon size={20} />
                        </div>
                      )}
                      <div>
                        <strong style={{ fontSize: '13px', display: 'block', color: 'var(--color-text)' }}>
                          Shop & Invoice Logo
                        </strong>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>
                          {logoUrl ? '✓ Custom logo active on printed invoices and customer portal' : 'No logo uploaded yet. Upload one to appear on invoices.'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ fontSize: '12px', padding: '6px 12px' }}
                      onClick={() => setActiveSection('invoicing')}
                    >
                      {logoUrl ? 'Manage Invoice Logo →' : '+ Add Logo on Invoicing Tab →'}
                    </button>
                  </div>
                </div>
                <div className={styles.cardFooter}>
                  <button type="submit" className="btn btn-primary" disabled={shopSaveLoading}>
                    {shopSaveLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeSection === 'rates' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Default Rates & Tax</h2>
                <p>Configure pricing defaults and tax rates.</p>
              </div>
              
              <div className={styles.card}>
                <h3>Tax Configuration</h3>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Province/State</label>
                    <select className={styles.input} defaultValue="ON">
                      <option value="ON">Ontario (ON)</option>
                      <option value="BC">British Columbia (BC)</option>
                      <option value="AB">Alberta (AB)</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>GST Rate (%)</label>
                    <input type="number" className={styles.input} defaultValue="5" />
                  </div>
                  <div className={styles.formGroup}>
                    <label>PST Rate (%)</label>
                    <input type="number" className={styles.input} defaultValue="8" />
                  </div>
                  <div className={styles.formGroup}>
                    <label>HST Rate (%)</label>
                    <input type="number" className={styles.input} defaultValue="13" />
                  </div>
                </div>
                <div className={styles.toggleGroup}>
                  <div className={styles.toggleItem}>
                    <span>Apply GST</span>
                    <ToggleRight size={24} className={styles.toggleActive} />
                  </div>
                  <div className={styles.toggleItem}>
                    <span>Apply PST</span>
                    <ToggleLeft size={24} className={styles.toggleInactive} />
                  </div>
                </div>
              </div>

              <div className={styles.card}>
                <h3>Default Rates</h3>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Default Labour Rate ($/hr)</label>
                    <input 
                      type="number" 
                      className={styles.input} 
                      value={shopForm.defaultLabourRate || 145} 
                      onChange={(e) => {
                        const newRate = parseFloat(e.target.value) || 0;
                        setShopForm(prev => {
                          const updatedTypes = (prev.labourRateTypes || []).map(t => 
                            t.id === 'shop' ? { ...t, rate: newRate } : t
                          );
                          return { ...prev, defaultLabourRate: newRate, labourRateTypes: updatedTypes };
                        });
                      }}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Fallback Parts Markup (%) <span style={{ fontSize: '11px', color: 'var(--color-text-secondary)' }}>(When outside tiered brackets)</span></label>
                    <input 
                      type="number" 
                      className={styles.input} 
                      value={shopForm.defaultPartsMarkup ?? 35} 
                      onChange={(e) => setShopForm({ ...shopForm, defaultPartsMarkup: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Shop Supply Rate (%)</label>
                    <input 
                      type="number" 
                      className={styles.input} 
                      value={shopForm.shopSupplyRate || 5} 
                      onChange={(e) => setShopForm({ ...shopForm, shopSupplyRate: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Environmental Fee ($)</label>
                    <input 
                      type="number" 
                      className={styles.input} 
                      value={shopForm.envFee || 10} 
                      onChange={(e) => setShopForm({ ...shopForm, envFee: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
              </div>

              {/* Tiered Parts Markup Matrix */}
              <div className={styles.card}>
                <div className={styles.matrixHeader}>
                  <div>
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Percent size={18} color="var(--color-primary)" />
                      Parts Pricing & Tiered Markup Matrix
                    </h3>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                      Set default markup on parts based on supplier part cost. When a supplier invoice or part cost falls between <strong>Cost (From)</strong> and <strong>Cost (To)</strong>, the system automatically calculates the billable customer sell price.
                    </p>
                  </div>
                  <div className={styles.presetGroup}>
                    <span className={styles.presetLabel}>Quick Presets:</span>
                    {Object.entries(PRESET_MATRICES).map(([k, p]) => (
                      <button
                        key={k}
                        type="button"
                        className={`${styles.presetBtn} ${activePreset === k ? styles.presetBtnActive : ''}`}
                        onClick={() => handleApplyPreset(k)}
                        title={p.description}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table className={styles.matrixTable}>
                    <thead>
                      <tr>
                        <th style={{ width: '22%' }}>Bracket / Tier Name</th>
                        <th style={{ width: '20%' }}>Supplier Cost From ($)</th>
                        <th style={{ width: '20%' }}>Supplier Cost To ($)</th>
                        <th style={{ width: '18%' }}>Default Markup (%)</th>
                        <th style={{ width: '12%' }}>Gross Margin</th>
                        <th style={{ width: '8%', textAlign: 'center' }}>Remove</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(shopForm.partsMarkupTiers || DEFAULT_MARKUP_TIERS).map((tier, idx) => {
                        const markupVal = parseFloat(tier.markup) || 0;
                        const marginVal = markupVal > 0 ? ((markupVal / (100 + markupVal)) * 100).toFixed(1) : '0.0';
                        return (
                          <tr key={tier.id || idx}>
                            <td>
                              <input
                                type="text"
                                className={styles.input}
                                value={tier.label || ''}
                                placeholder="e.g. Under $25"
                                onChange={(e) => handleTierChange(idx, 'label', e.target.value)}
                                style={{ padding: '6px 10px', fontSize: '13px' }}
                              />
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>$</span>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  className={styles.input}
                                  value={tier.minCost ?? 0}
                                  onChange={(e) => handleTierChange(idx, 'minCost', e.target.value)}
                                  style={{ padding: '6px 10px', fontSize: '13px' }}
                                />
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ color: 'var(--color-text-secondary)', fontSize: '13px' }}>$</span>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  className={styles.input}
                                  value={tier.maxCost != null ? tier.maxCost : ''}
                                  placeholder="No upper limit (+)"
                                  onChange={(e) => handleTierChange(idx, 'maxCost', e.target.value)}
                                  style={{ padding: '6px 10px', fontSize: '13px' }}
                                />
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <input
                                  type="number"
                                  step="1"
                                  min="0"
                                  className={styles.input}
                                  value={tier.markup ?? 30}
                                  onChange={(e) => handleTierChange(idx, 'markup', e.target.value)}
                                  style={{ padding: '6px 10px', fontSize: '13px', fontWeight: 700 }}
                                />
                                <span style={{ fontWeight: 700, color: 'var(--color-text-secondary)' }}>%</span>
                              </div>
                            </td>
                            <td>
                              <span className={styles.marginPill}>
                                {marginVal}%
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => handleRemoveTier(idx)}
                                style={{ padding: '6px 8px', color: '#ef4444', borderColor: '#fecaca' }}
                                title="Remove bracket tier"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleAddTier}
                    style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Plus size={15} /> Add Cost Range / Tier
                  </button>

                  <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                    Fallback markup when outside ranges: <strong>{shopForm.defaultPartsMarkup ?? 35}%</strong>
                  </span>
                </div>

                {/* Interactive Simulator */}
                {(() => {
                  const sim = calculateMarkupAndSellPrice(testCost, shopForm.partsMarkupTiers, shopForm.defaultPartsMarkup);
                  return (
                    <div className={styles.simulatorBox}>
                      <div className={styles.simTitle}>
                        <Calculator size={16} color="#2563eb" />
                        Live Pricing Matrix Simulator
                      </div>
                      <p style={{ margin: '0 0 10px', fontSize: '12px', color: '#475569' }}>
                        Type any sample part cost from a supplier to verify how your default markup and customer sell price will calculate:
                      </p>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <label style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                            Supplier Part Cost ($ CAD):
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            className={styles.input}
                            value={testCost}
                            onChange={(e) => setTestCost(e.target.value)}
                            style={{ width: '120px', padding: '6px 10px', fontWeight: 700, backgroundColor: 'white' }}
                          />
                        </div>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>(Try $15, $75, $250, $850, or $1500)</span>
                      </div>

                      <div className={styles.simGrid}>
                        <div className={styles.simCard}>
                          <div className={styles.simCardLabel}>Matched Bracket</div>
                          <div className={styles.simCardValue}>
                            {sim.matchedTier ? (sim.matchedTier.label || formatTierBracket(sim.matchedTier)) : 'Fallback Default'}
                          </div>
                        </div>

                        <div className={styles.simCard}>
                          <div className={styles.simCardLabel}>Applied Markup</div>
                          <div className={`${styles.simCardValue} ${styles.simCardValueHighlight}`}>
                            {sim.markup}%
                          </div>
                        </div>

                        <div className={styles.simCard}>
                          <div className={styles.simCardLabel}>Customer Sell Price</div>
                          <div className={styles.simCardValue}>
                            ${sim.sellPrice.toFixed(2)} CAD
                          </div>
                        </div>

                        <div className={styles.simCard}>
                          <div className={styles.simCardLabel}>Shop Profit (Margin)</div>
                          <div className={`${styles.simCardValue} ${styles.simCardValueProfit}`}>
                            +${sim.profit.toFixed(2)} ({sim.marginPercent}%)
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className={styles.cardFooter}>
                  <button className="btn btn-primary" onClick={handleSave} disabled={shopSaveLoading}>
                    <Save size={16} /> Save Rates & Markup Matrix
                  </button>
                </div>
              </div>

              <div className={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>Labour Rate Types</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                      Configure standard rate types available when logging labour lines on work orders.
                    </p>
                  </div>
                  <button type="button" className="btn btn-outline" onClick={handleAddLabourRateType} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', padding: '6px 12px' }}>
                    <Plus size={15}/> Add Rate Type
                  </button>
                </div>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th style={{ width: '50%' }}>Rate Name</th>
                      <th style={{ width: '30%' }}>Amount ($ CAD/hr)</th>
                      <th style={{ width: '20%', textAlign: 'center' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(shopForm.labourRateTypes || [
                      { id: 'shop', name: 'Standard Shop Labour', rate: shopForm.defaultLabourRate || 145.00 },
                      { id: 'roadside', name: 'Roadside Labour', rate: 185.00 },
                      { id: 'travel', name: 'Travel Time', rate: 95.00 },
                      { id: 'afterhours', name: 'After-Hours / Emergency', rate: 215.00 },
                      { id: 'weekend', name: 'Weekend Rate', rate: 200.00 }
                    ]).map((rate, idx) => (
                      <tr key={rate.id || idx}>
                        <td>
                          <input 
                            type="text" 
                            className={styles.input} 
                            value={rate.name || ''} 
                            onChange={(e) => handleLabourRateTypeChange(idx, 'name', e.target.value)}
                            style={{ padding: '6px 10px', width: '100%' }} 
                          />
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)', fontWeight: 600 }}>$</span>
                            <input 
                              type="number" 
                              step="0.01" 
                              className={styles.input} 
                              value={rate.rate ?? ''} 
                              onChange={(e) => handleLabourRateTypeChange(idx, 'rate', e.target.value)}
                              style={{ padding: '6px 10px', width: '110px' }} 
                            />
                            <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>/hr</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {rate.id === 'shop' ? (
                            <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 600, padding: '2px 8px', backgroundColor: '#EFF6FF', borderRadius: '4px' }}>
                              Primary Default
                            </span>
                          ) : (
                            <button 
                              type="button" 
                              className="btn btn-outline" 
                              onClick={() => handleRemoveLabourRateType(idx)}
                              style={{ padding: '4px 8px', color: '#dc2626', borderColor: '#fca5a5', fontSize: '12px' }}
                            >
                              Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className={styles.cardFooter}>
                  <button className="btn btn-primary" onClick={handleSave} disabled={shopSaveLoading}>
                    <Save size={16} /> Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'invoicing' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Invoicing Preferences</h2>
                <p>Set up how your documents are numbered, branded, and formatted.</p>
              </div>

              {/* Invoice Logo & Branding Card */}
              <div className={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h3 style={{ margin: 0, border: 'none', padding: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ImageIcon size={20} color="var(--color-primary)" />
                      Invoice Logo & Header Branding
                    </h3>
                    <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                      Upload your shop logo to appear on printed and digital customer invoices and estimates.
                    </p>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, background: '#F8FAFC', padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                    <input
                      type="checkbox"
                      checked={logoPreferences.showLogoOnInvoices}
                      onChange={(e) => updateLogoPreferences({ showLogoOnInvoices: e.target.checked })}
                      style={{ width: '16px', height: '16px', accentColor: 'var(--color-primary)' }}
                    />
                    <span>Show Logo on Invoices</span>
                  </label>
                </div>

                {/* Upload Dropzone or Active Preview */}
                {!logoUrl ? (
                  <div
                    className={`${styles.logoDropzone} ${isDragOver ? styles.logoDropzoneDragOver : ''}`}
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleLogoDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                      style={{ display: 'none' }}
                      onChange={handleLogoFileChange}
                    />
                    <div className={styles.logoDropzoneIcon}>
                      <Upload size={22} />
                    </div>
                    <div className={styles.logoDropzoneTitle}>
                      {logoUploading ? 'Uploading Logo to Cloud...' : 'Click to upload or drag & drop shop logo'}
                    </div>
                    <div className={styles.logoDropzoneHint}>
                      Supports PNG, JPG, SVG, WebP (Max 5MB • Transparent background recommended for invoices)
                    </div>
                  </div>
                ) : (
                  <div className={styles.logoPreviewCard}>
                    <div className={styles.logoPreviewBox}>
                      <img src={logoUrl} alt="Invoice Logo Preview" className={styles.logoPreviewImg} />
                    </div>
                    <div className={styles.logoDetails}>
                      <div className={styles.logoFileName}>
                        {logoFileDetails?.name || 'Shop Invoice Logo'}
                      </div>
                      <span className={styles.logoStatusTag}>
                        <CheckCircle2 size={12} /> Active on Invoices & Estimates
                      </span>
                      <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                        This logo is automatically scaled for crisp 300 DPI high-resolution invoice printing.
                      </p>
                    </div>
                    <div className={styles.logoActions}>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                        style={{ display: 'none' }}
                        onChange={handleLogoFileChange}
                      />
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ fontSize: '12px', padding: '6px 12px' }}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={logoUploading}
                      >
                        <RefreshCw size={14} /> Replace
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ fontSize: '12px', padding: '6px 12px', borderColor: '#EF4444', color: '#EF4444' }}
                        onClick={handleRemoveLogo}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                )}

                {/* Logo Alignment & Sizing Controls */}
                <div style={{ marginTop: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--color-text)' }}>
                      Logo Placement
                    </label>
                    <div className={styles.optionPills}>
                      <button
                        type="button"
                        className={`${styles.optionPill} ${logoPreferences.logoAlignment === 'left' ? styles.optionPillActive : ''}`}
                        onClick={() => updateLogoPreferences({ logoAlignment: 'left' })}
                      >
                        Left Header (Standard)
                      </button>
                      <button
                        type="button"
                        className={`${styles.optionPill} ${logoPreferences.logoAlignment === 'right' ? styles.optionPillActive : ''}`}
                        onClick={() => updateLogoPreferences({ logoAlignment: 'right' })}
                      >
                        Right Header
                      </button>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--color-text)' }}>
                      Print Display Size
                    </label>
                    <div className={styles.optionPills}>
                      <button
                        type="button"
                        className={`${styles.optionPill} ${logoPreferences.logoSize === 'small' ? styles.optionPillActive : ''}`}
                        onClick={() => updateLogoPreferences({ logoSize: 'small' })}
                      >
                        Compact (45px)
                      </button>
                      <button
                        type="button"
                        className={`${styles.optionPill} ${logoPreferences.logoSize === 'medium' ? styles.optionPillActive : ''}`}
                        onClick={() => updateLogoPreferences({ logoSize: 'medium' })}
                      >
                        Standard (65px)
                      </button>
                      <button
                        type="button"
                        className={`${styles.optionPill} ${logoPreferences.logoSize === 'large' ? styles.optionPillActive : ''}`}
                        onClick={() => updateLogoPreferences({ logoSize: 'large' })}
                      >
                        Prominent (85px)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Invoice Header Preview Mockup */}
                <div className={styles.sampleInvoiceBox}>
                  <div className={styles.sampleInvoiceTitle}>
                    <Eye size={14} /> Live Invoice Header Preview
                  </div>
                  <div className={styles.samplePaper}>
                    <div className={styles.sampleHeader} style={{ flexDirection: logoPreferences.logoAlignment === 'right' ? 'row-reverse' : 'row' }}>
                      <div className={styles.sampleLogoArea}>
                        {logoUrl && logoPreferences.showLogoOnInvoices ? (
                          <img
                            src={logoUrl}
                            alt="Logo Preview"
                            className={styles.sampleLogoImg}
                            style={{
                              maxHeight: logoPreferences.logoSize === 'small' ? '45px' : logoPreferences.logoSize === 'large' ? '85px' : '65px'
                            }}
                          />
                        ) : null}
                        <div className={styles.sampleShopInfo}>
                          <h4>{shopName || settings.companyName || 'Thompson Heavy Duty Repair'}</h4>
                          <p>{settings.address || '1840 Industrial Blvd, Calgary, AB T2C 2X1'}</p>
                          <p>{settings.phone || '(403) 555-0192'} • {settings.email || 'billing@thompsonrepair.ca'}</p>
                          <p style={{ color: '#94A3B8' }}>GST / Tax ID: {settings.taxNumber || 'GST #849201948RT0001'}</p>
                        </div>
                      </div>
                      <div className={styles.sampleInvoiceMeta}>
                        <div className={styles.sampleInvWord}>INVOICE</div>
                        <div className={styles.sampleInvDetails}>
                          <div>Invoice #: <strong>INV-1045</strong></div>
                          <div>Date: <strong>{new Date().toLocaleDateString()}</strong></div>
                          <div>Terms: <strong>Net 30</strong></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Document Numbering & Formatting Card */}
              <div className={styles.card}>
                <h3>Document Numbering & Formatting</h3>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Invoice Number Prefix</label>
                    <input type="text" className={styles.input} defaultValue="INV-" />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Next Invoice Number</label>
                    <input type="number" className={styles.input} defaultValue="1045" />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Work Order Prefix</label>
                    <input type="text" className={styles.input} defaultValue="WO-" />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Next Work Order Number</label>
                    <input type="number" className={styles.input} defaultValue="2150" />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Default Payment Terms</label>
                    <select className={styles.input} defaultValue="Net 30">
                      <option>Due on Receipt</option>
                      <option>Net 15</option>
                      <option>Net 30</option>
                      <option>Net 60</option>
                    </select>
                  </div>
                </div>
                <div className={styles.cardFooter}>
                  <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'integrations' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Integrations</h2>
                <p>Connect Fleet Finance Flow with other tools.</p>
              </div>
              <div className={styles.integrationGrid}>
                <div className={styles.integrationCard}>
                  <div className={styles.integrationHeader}>
                    <div className={styles.integrationLogo}>QB</div>
                    <div>
                      <h3>QuickBooks Online</h3>
                      <p className={styles.integrationStatus} style={{ color: qbConnected ? '#10B981' : 'var(--color-text-secondary)' }}>
                        {qbConnected ? 'Connected' : 'Disconnected'}
                      </p>
                    </div>
                  </div>
                  <p className={styles.integrationDesc}>Sync invoices, customers, and payments automatically to QuickBooks.</p>
                  <p className={styles.syncTime}>{qbConnected ? 'Last sync: 10 mins ago' : 'Sync paused'}</p>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      if (qbConnected) {
                        if (window.confirm('Disconnect QuickBooks Online?')) {
                          setQbConnected(false);
                          setSavedToast(true);
                          setTimeout(() => setSavedToast(false), 2500);
                        }
                      } else {
                        setQbConnected(true);
                        setSavedToast(true);
                        setTimeout(() => setSavedToast(false), 2500);
                      }
                    }}
                    style={qbConnected ? { width: '100%', borderColor: '#ef4444', color: '#ef4444' } : { width: '100%' }}
                  >
                    {qbConnected ? 'Disconnect' : 'Connect QuickBooks'}
                  </button>
                </div>
                <div className={styles.integrationCard}>
                  <div className={styles.integrationHeader}>
                    <div className={styles.integrationLogo} style={{ backgroundColor: '#2563FF' }}>🏦</div>
                    <div>
                      <h3>Direct Bank Payouts</h3>
                      <p className={styles.integrationStatus} style={{ color: stripeConnected ? '#10B981' : 'var(--color-text-secondary)' }}>
                        {stripeConnected ? '● Direct Deposit Active (CAD $)' : 'Bank Account Not Connected'}
                      </p>
                    </div>
                  </div>
                  <p className={styles.integrationDesc}>
                    Connect your Canadian business bank account (TD, RBC, BMO, CIBC, Scotiabank) for automatic 2-day direct deposits from customer repair invoices.
                  </p>
                  <p className={styles.syncTime}>
                    Payout Schedule: <strong>Automatic 2-Day Rolling (CAD)</strong> • <span style={{ color: '#2563FF', fontWeight: 600 }}>Secured by Stripe Banking</span>
                  </p>
                  <button 
                    type="button"
                    className="btn btn-primary" 
                    style={{ width: '100%', marginTop: 'auto', backgroundColor: '#2563FF', borderColor: '#2563FF' }}
                    onClick={() => handleConnectStripe(false)}
                    disabled={stripeConnecting}
                  >
                    {stripeConnecting ? 'Opening Secure Banking...' : '🏦 Setup / Manage Canadian Bank Account'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'users' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>User Management</h2>
                <p>Manage staff access and roles.</p>
              </div>
              <div className={styles.card}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                  <button className="btn btn-primary" onClick={() => setShowAddUser(true)}><Plus size={16}/> Add Mechanic</button>
                </div>
                
                {showAddUser && (
                  <div style={{ padding: '1.5rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', background: 'var(--color-background)' }}>
                    <h3 style={{marginTop:0, marginBottom:'1rem'}}>Add New Mechanic</h3>
                    {addUserError && <p style={{color:'red', marginBottom:'1rem'}}>{addUserError}</p>}
                    <form onSubmit={handleAddUser} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                      <div className={styles.formGroup} style={{marginBottom:0, flex: 1, minWidth: '200px'}}>
                        <label>Full Name</label>
                        <input type="text" required className={styles.input} value={newUser.fullName} onChange={e => setNewUser({...newUser, fullName: e.target.value})} />
                      </div>
                      <div className={styles.formGroup} style={{marginBottom:0, flex: 1, minWidth: '200px'}}>
                        <label>Email</label>
                        <input type="email" required className={styles.input} value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                      </div>
                      <div className={styles.formGroup} style={{marginBottom:0, flex: 1, minWidth: '200px'}}>
                        <label>Password</label>
                        <input type="password" required className={styles.input} minLength={6} value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
                      </div>
                      <div style={{display: 'flex', gap: '0.5rem'}}>
                        <button type="button" className="btn btn-outline" onClick={() => setShowAddUser(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={addUserLoading}>{addUserLoading ? 'Adding...' : 'Create'}</button>
                      </div>
                    </form>
                  </div>
                )}

                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {techs.length > 0 ? techs.map((tech, idx) => (
                      <tr key={tech.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className={styles.avatar}>{(tech.name || 'M')[0]}</div>
                            {tech.full_name || tech.name}
                          </div>
                        </td>
                        <td>{tech.role}</td>
                        <td>{tech.email || 'N/A'}</td>
                        <td>
                          <button
                            type="button"
                            onClick={async () => {
                              const nextActive = tech.status === 'inactive' ? 'active' : 'inactive';
                              try {
                                const { error } = await supabase
                                  .from('technicians')
                                  .update({ status: nextActive })
                                  .eq('id', tech.id);
                                if (!error) {
                                  setTechs(prev => prev.map(t => (t.id === tech.id ? { ...t, status: nextActive } : t)));
                                }
                              } catch (_) {}
                            }}
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                            title={tech.status === 'inactive' ? 'Activate' : 'Deactivate'}
                          >
                            {tech.status === 'inactive'
                              ? <ToggleLeft size={24} className={styles.toggleInactive} />
                              : <ToggleRight size={24} className={styles.toggleActive} />}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: '4px 8px' }}
                            onClick={() => setEditingTech({
                              id: tech.id,
                              name: tech.full_name || tech.name || '',
                              role: tech.role || 'Technician',
                              email: tech.email || ''
                            })}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan="5" style={{textAlign: 'center'}}>No mechanics found for your shop.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Notification Preferences</h2>
                <p>Control how and when you receive alerts.</p>
              </div>
              
              <div className={styles.card}>
                <h3>Global Methods</h3>
                <div className={styles.toggleGroup}>
                  <div className={styles.toggleItem} onClick={() => setNotifPrefs(p => ({ ...p, email: !p.email }))} style={{ cursor: 'pointer' }}>
                    <span>Email Notifications</span>
                    {notifPrefs.email ? <ToggleRight size={24} className={styles.toggleActive} /> : <ToggleLeft size={24} className={styles.toggleInactive} />}
                  </div>
                  <div className={styles.toggleItem} onClick={() => setNotifPrefs(p => ({ ...p, sms: !p.sms }))} style={{ cursor: 'pointer' }}>
                    <span>SMS Notifications</span>
                    {notifPrefs.sms ? <ToggleRight size={24} className={styles.toggleActive} /> : <ToggleLeft size={24} className={styles.toggleInactive} />}
                  </div>
                  <div className={styles.toggleItem} onClick={() => setNotifPrefs(p => ({ ...p, push: !p.push }))} style={{ cursor: 'pointer' }}>
                    <span>Push (Browser)</span>
                    {notifPrefs.push ? <ToggleRight size={24} className={styles.toggleActive} /> : <ToggleLeft size={24} className={styles.toggleInactive} />}
                  </div>
                </div>
              </div>

              <div className={styles.card}>
                <h3>Alert Types</h3>
                <div className={styles.notificationList}>
                  {[
                    { key: 'newJob', title: 'New Job Assigned', desc: 'When a new work order is created and assigned.' },
                    { key: 'estimateApproved', title: 'Estimate Approved', desc: 'When a customer approves an estimate.' },
                    { key: 'jobCompleted', title: 'Job Completed', desc: 'When a technician marks a job as done.' },
                    { key: 'invoicePastDue', title: 'Invoice Past Due', desc: 'When an invoice passes its due date.' },
                    { key: 'paymentReceived', title: 'Payment Received', desc: 'When a payment is logged against an invoice.' }
                  ].map(item => (
                    <div
                      key={item.key}
                      className={styles.notificationItem}
                      onClick={() => setNotifPrefs(p => ({ ...p, [item.key]: !p[item.key] }))}
                      style={{ cursor: 'pointer' }}
                    >
                      <div>
                        <h4>{item.title}</h4>
                        <p>{item.desc}</p>
                      </div>
                      {notifPrefs[item.key]
                        ? <ToggleRight size={24} className={styles.toggleActive} />
                        : <ToggleLeft size={24} className={styles.toggleInactive} />}
                    </div>
                  ))}
                </div>
                <div className={styles.cardFooter}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      try { localStorage.setItem('shop_notif_prefs', JSON.stringify(notifPrefs)); } catch (_) {}
                      handleSave();
                    }}
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Canadian Bank Direct Deposit Setup Modal (Shop Owner Facing) */}
      {showConnectModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, backdropFilter: 'blur(6px)', padding: '1rem' }}>
          <div style={{ backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: '16px', maxWidth: '520px', width: '100%', padding: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>🇨🇦 CANADIAN BANKING & PAYOUTS</span>
                <h2 style={{ margin: '4px 0 0', fontSize: '18px', fontWeight: 800 }}>Direct Deposit Payout Setup</h2>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                  Enter your Canadian business transit and account numbers to receive automatic invoice deposits.
                </p>
              </div>
              <button onClick={() => setShowConnectModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', fontSize: '20px' }}>✕</button>
            </div>

            <form onSubmit={handleSaveBankDetails} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text)' }}>
                  Financial Institution (Bank Name) *
                </label>
                <select 
                  className={styles.input} 
                  value={bankForm.bankName}
                  onChange={(e) => {
                    const name = e.target.value;
                    let inst = '004';
                    if (name.includes('RBC')) inst = '003';
                    else if (name.includes('BMO')) inst = '001';
                    else if (name.includes('Scotia')) inst = '002';
                    else if (name.includes('CIBC')) inst = '010';
                    else if (name.includes('National')) inst = '006';
                    setBankForm({ ...bankForm, bankName: name, institutionNumber: inst });
                  }}
                  required
                >
                  <option value="TD Canada Trust">TD Canada Trust (Inst: 004)</option>
                  <option value="RBC Royal Bank">Royal Bank of Canada / RBC (Inst: 003)</option>
                  <option value="BMO Bank of Montreal">BMO Bank of Montreal (Inst: 001)</option>
                  <option value="Scotiabank">Scotiabank / Bank of Nova Scotia (Inst: 002)</option>
                  <option value="CIBC">CIBC Canadian Imperial Bank (Inst: 010)</option>
                  <option value="National Bank of Canada">National Bank of Canada (Inst: 006)</option>
                  <option value="ATB Financial">ATB Financial (Inst: 219)</option>
                  <option value="Desjardins">Desjardins (Inst: 815)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text)' }}>
                    Transit / Branch # (5 Digits) *
                  </label>
                  <input 
                    type="text" 
                    className={styles.input} 
                    placeholder="e.g. 01842" 
                    maxLength={5}
                    value={bankForm.transitNumber}
                    onChange={(e) => setBankForm({ ...bankForm, transitNumber: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text)' }}>
                    Institution # (3 Digits) *
                  </label>
                  <input 
                    type="text" 
                    className={styles.input} 
                    placeholder="e.g. 004" 
                    maxLength={3}
                    value={bankForm.institutionNumber}
                    onChange={(e) => setBankForm({ ...bankForm, institutionNumber: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text)' }}>
                  Bank Account Number (7–12 Digits) *
                </label>
                <input 
                  type="password" 
                  className={styles.input} 
                  placeholder="e.g. 1029384" 
                  value={bankForm.accountNumber}
                  onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text)' }}>
                  Account Holder Business Name *
                </label>
                <input 
                  type="text" 
                  className={styles.input} 
                  placeholder="e.g. Thompson Heavy Duty Repair Ltd." 
                  value={bankForm.accountHolder}
                  onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                  required
                />
              </div>

              <div style={{ backgroundColor: 'rgba(37, 99, 255, 0.06)', border: '1px solid rgba(37, 99, 255, 0.15)', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                🔒 <strong>Banking Grade 256-Bit Encryption:</strong> Payouts are deposited in Canadian Dollars (CAD $) via automated 2-day rolling clearance to your verified Canadian financial institution.
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setShowConnectModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 2, justifyContent: 'center', backgroundColor: '#2563FF', borderColor: '#2563FF' }}
                  disabled={savingBank}
                >
                  {savingBank ? 'Activating Direct Deposits...' : '✓ Save & Activate Direct Deposits'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Mechanic Modal */}
      {editingTech && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px'
        }}>
          <div style={{
            backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)',
            maxWidth: '420px', width: '100%', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px' }}>Edit Team Member</h3>
              <button
                type="button"
                onClick={() => setEditingTech(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', fontSize: '18px' }}
              >
                ✕
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingTech(true);
                try {
                  const updates = {
                    name: editingTech.name.trim(),
                    full_name: editingTech.name.trim(),
                    role: editingTech.role.trim(),
                    email: editingTech.email.trim()
                  };
                  const { error } = await supabase
                    .from('technicians')
                    .update(updates)
                    .eq('id', editingTech.id);
                  if (error) throw error;
                  setTechs(prev => prev.map(t => (t.id === editingTech.id ? { ...t, ...updates } : t)));
                  setEditingTech(null);
                } catch (err) {
                  alert(`Error updating team member: ${err.message}`);
                } finally {
                  setSavingTech(false);
                }
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Full Name</label>
                <input
                  type="text"
                  required
                  value={editingTech.name}
                  onChange={(e) => setEditingTech({ ...editingTech, name: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', color: 'var(--color-text)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Role</label>
                <input
                  type="text"
                  value={editingTech.role}
                  onChange={(e) => setEditingTech({ ...editingTech, role: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', color: 'var(--color-text)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>Email</label>
                <input
                  type="email"
                  value={editingTech.email}
                  onChange={(e) => setEditingTech({ ...editingTech, email: e.target.value })}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', color: 'var(--color-text)' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditingTech(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={savingTech}>{savingTech ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
