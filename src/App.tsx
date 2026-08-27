import { useWeather } from './hooks/useWeather';
import { AtmosphericBackground } from './components/AtmosphericBackground';
import { Header } from './components/Header';
import { RecentSearches } from './components/RecentSearches';
import { HeroWeather } from './components/HeroWeather';
import { HourlyTimeline } from './components/HourlyTimeline';
import { WeatherChart } from './components/WeatherChart';
import { MetricCards } from './components/MetricCards';
import { SunCycleCard } from './components/SunCycleCard';
import { DailyForecast } from './components/DailyForecast';
import { SkeletonLoader } from './components/SkeletonLoader';
import { ErrorState } from './components/ErrorState';
import { Footer } from './components/Footer';

export function App() {
  const {
    weatherData,
    location,
    unit,
    isLoading,
    isLocating,
    error,
    recentLocations,
    toggleUnit,
    selectLocation,
    requestUserLocation,
    refresh,
  } = useWeather();

  const category = weatherData?.current.condition.category || 'clear';
  const isDay = weatherData?.current.isDay ?? true;

  return (
    <div className="min-h-screen text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-x-hidden">
      {/* Animated Glass Atmospheric Background */}
      <AtmosphericBackground category={category} isDay={isDay} />

      {/* Main App Canvas */}
      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* Sticky Header */}
        <Header
          onSelectLocation={selectLocation}
          onRequestLocation={requestUserLocation}
          unit={unit}
          onToggleUnit={toggleUnit}
          isLocating={isLocating}
          isLoading={isLoading}
          onRefresh={refresh}
          lastUpdated={weatherData?.lastUpdated}
        />

        {/* Content Body */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-4">
          
          {/* Recent Location Pills */}
          <RecentSearches
            recents={recentLocations}
            onSelect={selectLocation}
            currentLocationId={location.id}
          />

          {/* Loading State */}
          {isLoading && !weatherData && <SkeletonLoader />}

          {/* Error State */}
          {error && (
            <ErrorState
              error={error}
              onRetry={refresh}
              onSelectLocation={selectLocation}
            />
          )}

          {/* Main Weather Experience */}
          {!error && weatherData && (
            <>
              {/* Hero Weather Section */}
              <HeroWeather
                current={weatherData.current}
                location={weatherData.location}
                unit={unit}
              />

              {/* Core Feature: Last 24 Hours Timeline */}
              <HourlyTimeline
                past24Hours={weatherData.past24Hours}
                next24Hours={weatherData.next24Hours}
                allHourly={weatherData.allHourly}
                unit={unit}
              />

              {/* 24-Hour Trend Visualization Chart */}
              <WeatherChart
                hourlyData={weatherData.allHourly}
                unit={unit}
              />

              {/* Detailed Metrics Grid & Sun Cycle Arc */}
              <div className="my-8">
                <MetricCards current={weatherData.current} unit={unit} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-8">
                <div className="lg:col-span-2">
                  <DailyForecast daily={weatherData.daily} unit={unit} />
                </div>
                <div className="lg:col-span-1 flex flex-col justify-stretch">
                  <SunCycleCard
                    current={weatherData.current}
                    timezone={weatherData.timezone}
                  />
                </div>
              </div>
            </>
          )}

        </main>

        <Footer />
      </div>
    </div>
  );
}

export default App;
