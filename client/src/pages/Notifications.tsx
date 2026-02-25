import { useState, useEffect } from 'react';
import api from '../services/api';
import Card from '../components/Card';
import {
    Bell,
    CheckCircle,
    AlertCircle,
    Info,
    Clock,
    Trash2,
    CheckSquare
} from 'lucide-react';
import HasRole from '../components/Layout/HasRole';

interface Notification {
    id: number;
    message: string;
    type: 'info' | 'alert' | 'success';
    is_read: boolean;
    createdAt: string;
    link?: string;
}

const Notifications = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await api.get('/notifications');
            setNotifications(response.data);
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const markAsRead = async (id: number) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n =>
                n.id === id ? { ...n, is_read: true } : n
            ));
        } catch (error) {
            console.error('Failed to mark as read', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(notifications.map(n => ({ ...n, is_read: true })));
        } catch (error) {
            console.error('Failed to mark all as read', error);
        }
    };

    const deleteNotification = async (id: number) => {
        try {
            await api.delete(`/notifications/${id}`);
            setNotifications(notifications.filter(n => n.id !== id));
        } catch (error) {
            console.error('Failed to delete notification', error);
        }
    };

    const filteredNotifications = filter === 'unread'
        ? notifications.filter(n => !n.is_read)
        : notifications;

    const getIcon = (type: string) => {
        switch (type) {
            case 'alert': return <AlertCircle className="w-5 h-5 text-rose-500" />;
            case 'success': return <CheckCircle className="w-5 h-5 text-emerald-500" />;
            default: return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-10">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Notifications</h1>
                    <p className="text-slate-500 font-medium italic">Stay updated with the latest alerts and news</p>
                </div>

                <div className="flex bg-slate-100/50 p-1.5 rounded-2xl border border-slate-100">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${filter === 'all'
                            ? 'bg-white shadow-lg shadow-blue-900/5 text-primary'
                            : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setFilter('unread')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${filter === 'unread'
                            ? 'bg-white shadow-lg shadow-blue-900/5 text-primary'
                            : 'text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        Unread
                        {notifications.filter(n => !n.is_read).length > 0 && (
                            <span className="ml-2 bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                                {notifications.filter(n => !n.is_read).length}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            <div className="flex justify-between items-center px-2">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">
                    Showing {filteredNotifications.length} notifications
                </p>
                {notifications.some(n => !n.is_read) && (
                    <button
                        onClick={markAllAsRead}
                        className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2 hover:opacity-70 transition-opacity"
                    >
                        <CheckSquare className="w-4 h-4" />
                        Mark all as read
                    </button>
                )}
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                    </div>
                ) : filteredNotifications.length > 0 ? (
                    filteredNotifications.map((notification) => (
                        <Card
                            key={notification.id}
                            className={`p-1.5 border-none shadow-blue-900/5 group relative overflow-hidden transition-all duration-300 ${!notification.is_read ? 'bg-white' : 'bg-slate-50/50 opacity-80'}`}
                            noPadding
                        >
                            {!notification.is_read && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
                            )}
                            <div className="p-5 flex items-start gap-4">
                                <div className={`p-3 rounded-2xl shrink-0 ${notification.type === 'alert' ? 'bg-rose-50' :
                                    notification.type === 'success' ? 'bg-emerald-50' : 'bg-blue-50'
                                    }`}>
                                    {getIcon(notification.type)}
                                </div>
                                <div className="flex-1 min-w-0 pr-10">
                                    <div className="flex items-center gap-2 mb-1">
                                        <p className={`text-sm leading-relaxed ${!notification.is_read ? 'font-bold text-slate-900' : 'font-medium text-slate-600'}`}>
                                            {notification.message}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 mt-2">
                                        <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            <Clock className="w-3 h-3" />
                                            {new Date(notification.createdAt).toLocaleDateString()} at {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                        {notification.link && (
                                            <button
                                                onClick={() => {
                                                    markAsRead(notification.id);
                                                    window.location.href = notification.link!;
                                                }}
                                                className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:underline"
                                            >
                                                View
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <HasRole allowed={["admin","teacher"]}>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-4 top-1/2 -translate-y-1/2 flex gap-2">
                                        <button
                                            onClick={() => deleteNotification(notification.id)}
                                            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </HasRole>
                            </div>
                        </Card>
                    ))
                ) : (
                    <Card className="p-20 text-center border-none shadow-blue-900/5 bg-slate-50/30">
                        <div className="max-w-xs mx-auto">
                            <div className="w-16 h-16 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                <Bell className="w-8 h-8 text-slate-300" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 mb-2">Quiet for now</h3>
                            <p className="text-slate-400 text-sm font-medium">You don't have any notifications {filter === 'unread' ? 'that are unread' : ''}.</p>
                            {filter === 'unread' && (
                                <button
                                    onClick={() => setFilter('all')}
                                    className="mt-6 text-xs font-black text-primary uppercase tracking-widest border-b border-primary/20 pb-1"
                                >
                                    View all activity
                                </button>
                            )}
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default Notifications;
