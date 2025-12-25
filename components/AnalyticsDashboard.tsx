import React, { useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Users, Target, AlertCircle, Calendar, Award, Filter } from 'lucide-react';
import { CandidateProfile } from '../types';
import { AnalyticsService, AnalyticsMetrics } from '../services/analyticsService';

interface AnalyticsDashboardProps {
  candidates: CandidateProfile[];
  dateRange?: { start: Date; end: Date };
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ 
  candidates, 
  dateRange 
}) => {
  const metrics = useMemo(() => AnalyticsService.generateAnalytics(candidates), [candidates]);
  const insights = useMemo(() => AnalyticsService.generateInsights(metrics), [metrics]);

  const COLORS = ['#00a4e8', '#599229', '#9b51e0', '#f59e0b', '#ef4444', '#6b7280'];

  const filteredCandidates = useMemo(() => {
    if (!dateRange) return candidates;
    
    return candidates.filter(c => {
      const candidateDate = new Date(c.timestamp);
      return candidateDate >= dateRange.start && candidateDate <= dateRange.end;
    });
  }, [candidates, dateRange]);

  const filteredMetrics = useMemo(() => 
    AnalyticsService.generateAnalytics(filteredCandidates), 
    [filteredCandidates]
  );

  // Prepare chart data
  const personaChartData = Object.entries(filteredMetrics.personaDistribution).map(([persona, count]) => ({
    name: persona,
    value: count
  }));

  const statusChartData = Object.entries(filteredMetrics.statusDistribution).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count
  }));

  const skillChartData = Object.entries(filteredMetrics.skillFrequency)
    .slice(0, 10)
    .map(([skill, count]) => ({
      name: skill,
      count
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Calendar className="w-4 h-4" />
          {dateRange ? (
            `${dateRange.start.toLocaleDateString()} - ${dateRange.end.toLocaleDateString()}`
          ) : (
            'All time'
          )}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Candidates</p>
              <p className="text-2xl font-bold text-gray-900">{filteredMetrics.totalCandidates}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Analyzed</p>
              <p className="text-2xl font-bold text-gray-900">{filteredMetrics.analyzedCandidates}</p>
              <p className="text-xs text-gray-500">
                {filteredMetrics.totalCandidates > 0 
                  ? `${((filteredMetrics.analyzedCandidates / filteredMetrics.totalCandidates) * 100).toFixed(1)}%`
                  : '0%'
                }
              </p>
            </div>
            <Target className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Match Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredMetrics.averageMatchScore.toFixed(1)}%
              </p>
            </div>
            <Award className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Top Performers</p>
              <p className="text-2xl font-bold text-gray-900">{filteredMetrics.topPerformers.length}</p>
              <p className="text-xs text-gray-500">80%+ score</p>
            </div>
            <TrendingUp className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Candidate Activity Timeline</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={filteredMetrics.timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                labelFormatter={(value) => new Date(value as string).toLocaleDateString()}
                formatter={(value, name) => [
                  name === 'candidates' ? `${value} candidates` : `${value}%`,
                  name === 'candidates' ? 'Candidates' : 'Avg Score'
                ]}
              />
              <Line type="monotone" dataKey="candidates" stroke="#00a4e8" strokeWidth={2} />
              <Line type="monotone" dataKey="averageScore" stroke="#599229" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Persona Distribution */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Persona Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={personaChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {personaChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={statusChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#00a4e8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Skills */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Skills</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={skillChartData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={80} />
              <Tooltip />
              <Bar dataKey="count" fill="#599229" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Funnel Analysis */}
      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recruitment Funnel</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={filteredMetrics.funnelData} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis dataKey="stage" type="category" tick={{ fontSize: 12 }} width={120} />
            <Tooltip 
              formatter={(value, name) => [
                name === 'count' ? `${value} candidates` : `${value}%`,
                name === 'count' ? 'Candidates' : 'Percentage'
              ]}
            />
            <Bar dataKey="count" fill="#9b51e0" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Performers */}
      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performers</h3>
        <div className="space-y-3">
          {filteredMetrics.topPerformers.slice(0, 5).map((candidate, index) => (
            <div key={candidate.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-opinity-blue text-white rounded-full flex items-center justify-center text-sm font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{candidate.name}</p>
                  <p className="text-sm text-gray-500">{candidate.personaApplied}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  {candidate.analysis?.matchScore || 0}%
                </p>
                <p className="text-xs text-gray-500">Match Score</p>
              </div>
            </div>
          ))}
          {filteredMetrics.topPerformers.length === 0 && (
            <p className="text-gray-500 text-center py-8">No top performers to display</p>
          )}
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-white p-6 rounded-xl border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          AI Insights
        </h3>
        <div className="space-y-3">
          {insights.map((insight, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <p className="text-sm text-gray-700">{insight}</p>
            </div>
          ))}
          {insights.length === 0 && (
            <p className="text-gray-500 text-center py-8">No insights available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
