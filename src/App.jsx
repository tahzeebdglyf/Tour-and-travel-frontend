import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Layout from "./pages/layouts/Layout";
import Dashboard from "./pages/Superadmin/Superadmin";
import CustomerDashboard from "./pages/Customer/Dashboard/CustomerDashboard";
import { AuthProvider, useAuth } from "./auth/AuthContext";

//Landing
import Landing from "./pages/Customer/Landing/Landing";

// Flights
import AllFlights from "./pages/Flights/AllFlights";
import AllRoutes from "./pages/Flights/AddRoute";
import Airlines from "./pages/Flights/Airlines";
import FlightSchedules from "./pages/Flights/FlightSchedules";
import FareRules from "./pages/Flights/FareRules";
import BlackoutDates from "./pages/Flights/BlackoutDates";

// Hotels
import AllHotels from "./pages/Hotels/AllHotels";
import AddNewHotel from "./pages/Hotels/AddNewHotel";
import HotelRates from "./pages/Hotels/HotelRates";
import HotelImages from "./pages/Hotels/HotelImages";
import Contracts from "./pages/Hotels/Contracts";
import BulkUpload from "./pages/Hotels/BulkUpload";

// Bus
import AllBuses from "./pages/Bus/AllBuses";
import AddBusRoute from "./pages/Bus/AddBusRoute";
import BusOperators from "./pages/Bus/BusOperators";
import BusRoutes from "./pages/Bus/Routes";
import BusSchedules from "./pages/Bus/BusSchedules";
import SeatLayouts from "./pages/Bus/SeatLayouts";
import Amenities from "./pages/Bus/Amenities";
import BusBulkUpload from "./pages/Bus/BusBulkUpload";

// Train
import AllTrains from "./pages/Train/AllTrains";
import AddNewTrain from "./pages/Train/AddNewTrain";
import RunningTrains from "./pages/Train/RunningTrains";
import RoutesStations from "./pages/Train/RoutesStations";
import TrainSchedules from "./pages/Train/TrainSchedules";
import TrainSeatLayouts from "./pages/Train/TrainSeatLayouts";
import TrainClasses from "./pages/Train/TrainClasses";
import FareManagement from "./pages/Train/FareManagement";
import PnrEnquiry from "./pages/Train/PnrEnquiry";

// Holiday Packages
import AllPackages from "./pages/HolidayPackages/AllPackages";
import AddNewPackage from "./pages/HolidayPackages/AddNewPackage";
import PackageCategories from "./pages/HolidayPackages/PackageCategories";
import ItineraryBuilder from "./pages/HolidayPackages/ItineraryBuilder";

// Visa Services
import VisaAllApplications from "./pages/VisaServices/AllApplications";
import AddNewApplication from "./pages/VisaServices/AddNewApplication";
import CountryRequirements from "./pages/VisaServices/CountryRequirements";
import DocumentTemplates from "./pages/VisaServices/DocumentTemplates";

// Passport Services
import PassportAllApplications from "./pages/PassportServices/AllApplications";
import PassportNewApplication from "./pages/PassportServices/NewApplication";
import RenewalRequests from "./pages/PassportServices/RenewalRequests";
import StatusTracking from "./pages/PassportServices/StatusTracking";

//Forex Services
import CurrencyRates from "./pages/ForexServices/CurrencyRates";
import ForexOrders from "./pages/ForexServices/ForexOrders";
import AddCurrency from "./pages/ForexServices/AddCurrency";
import TransactionHistory from "./pages/ForexServices/TransactionHistory";

//Travel Insurance Services
import AllPolicies from "./pages/TravelInsurance/AllPolicies";
import AddNewPlan from "./pages/TravelInsurance/AddNewPlan";
import Claims from "./pages/TravelInsurance/Claims";
import Providers from "./pages/TravelInsurance/Providers";

// ActivitiesAttractions
import AllActivities from "./pages/ActivitiesAttractions/AllActivities";
import AddNewActivity from "./pages/ActivitiesAttractions/AddNewActivity";
import Categories from "./pages/ActivitiesAttractions/Categories";
import Bookings from "./pages/ActivitiesAttractions/Bookings";


//Cab Transfers
import AllBookings from "./pages/CabTransfers/AllBookings";
import AddNewVehicle from "./pages/CabTransfers/AddNewVehicle";
import Drivers from "./pages/CabTransfers/Drivers";
import FareSettings from "./pages/CabTransfers/FareSettings";

// Cruise Services
import AllCruises from "./pages/CruiseManagement/AllCruises";
import AddNewCruise from "./pages/CruiseManagement/AddNewCruise";
import CabinTypes from "./pages/CruiseManagement/CabinTypes";
import Itineraries from "./pages/CruiseManagement/Itineraries";

function RequireRole({ role, children }) {
  const { user } = useAuth();
  return user?.role === role ? (children || <Outlet />) : <Navigate to="/" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route element={<RequireRole role="customer"><Layout role="customer" /></RequireRole>}>
            <Route path="/customer/dashboard" element={<CustomerDashboard />} />
          </Route>
          <Route element={<RequireRole role="admin"><Layout role="admin" /></RequireRole>}>
          <Route path="/Admin" element={<Dashboard />} />

          {/* Flights */}
          <Route path="/flights/all" element={<AllFlights />} />
          <Route path="/flights/add-route" element={<AllRoutes />} />
          <Route path="/flights/airlines" element={<Airlines />} />
          <Route path="/flights/schedules" element={<FlightSchedules />} />
          <Route path="/flights/fare-rules" element={<FareRules />} />
          <Route path="/flights/blackout-dates" element={<BlackoutDates />} />

          {/* Hotels */}
          <Route path="/hotels/all" element={<AllHotels />} />
          <Route path="/hotels/add-hotel" element={<AddNewHotel />} />
          <Route path="/hotels/rates" element={<HotelRates />} />
          <Route path="/hotels/images" element={<HotelImages />} />
          <Route path="/hotels/contracts" element={<Contracts />} />
          <Route path="/hotels/bulk-upload" element={<BulkUpload />} />

          {/* Bus */}
          <Route path="/bus/all" element={<AllBuses />} />
          <Route path="/bus/add-bus" element={<AddBusRoute />} />
          <Route path="/bus/operators" element={<BusOperators />} />
          <Route path="/bus/routes" element={<BusRoutes />} />
          <Route path="/bus/schedules" element={<BusSchedules />} />
          <Route path="/bus/seat-layouts" element={<SeatLayouts />} />
          <Route path="/bus/amenities" element={<Amenities />} />
          <Route path="/bus/bulk-upload" element={<BusBulkUpload />} />

          {/* Train */}
          <Route path="/train/all" element={<AllTrains />} />
          <Route path="/train/add-train" element={<AddNewTrain />} />
          <Route path="/train/running" element={<RunningTrains />} />
          <Route path="/train/routes-stations" element={<RoutesStations />} />
          <Route path="/train/schedules" element={<TrainSchedules />} />
          <Route path="/train/seat-layouts" element={<TrainSeatLayouts />} />
          <Route path="/train/classes" element={<TrainClasses />} />
          <Route path="/train/fare-management" element={<FareManagement />} />
          <Route path="/train/pnr-enquiry" element={<PnrEnquiry />} />

          {/* Holiday Packages */}
          <Route path="/holiday-packages/all" element={<AllPackages />} />
          <Route path="/holiday-packages/add" element={<AddNewPackage />} />
          <Route path="/holiday-packages/categories" element={<PackageCategories />} />
          <Route path="/holiday-packages/itinerary-builder" element={<ItineraryBuilder />} />

          {/* Visa Services */}
          <Route path="/visa-services/all" element={<VisaAllApplications />} />
          <Route path="/visa-services/add" element={<AddNewApplication />} />
          <Route path="/visa-services/country-requirements" element={<CountryRequirements />} />
          <Route path="/visa-services/document-templates" element={<DocumentTemplates />} />

          {/* Passport Services */}
          <Route path="/passport-services/all" element={<PassportAllApplications />} />
          <Route path="/passport-services/new" element={<PassportNewApplication />} />
          <Route path="/passport-services/renewal" element={<RenewalRequests />} />
          <Route path="/passport-services/status" element={<StatusTracking />} />

          {/* Forex Services */}
          <Route path="/forex-services/rates" element={<CurrencyRates />} />
          <Route path="/forex-services/orders" element={<ForexOrders />} />
          <Route path="/forex-services/add-currency" element={<AddCurrency />} />
          <Route path="/forex-services/transactions" element={<TransactionHistory />} />

          {/*  Travel Insurance Services */}
          <Route path="/travel-insurance/all" element={<AllPolicies />} />
          <Route path="/travel-insurance/add-plan" element={<AddNewPlan />} />
          <Route path="/travel-insurance/claims" element={<Claims />} />
          <Route path="/travel-insurance/providers" element={<Providers />} />

          {/* Activities & Attractions */}
          <Route path="/activities/all" element={<AllActivities />} />
          <Route path="/activities/add" element={<AddNewActivity />} />
          <Route path="/activities/categories" element={<Categories />} />
          <Route path="/activities/bookings" element={<Bookings />} />

          {/* Cab Transfers */}
          <Route path="/cab-transfers/all" element={<AllBookings />} />
          <Route path="/cab-transfers/add-vehicle" element={<AddNewVehicle />} />
          <Route path="/cab-transfers/drivers" element={<Drivers />} />
          <Route path="/cab-transfers/fare-settings" element={<FareSettings />} />

          {/* Cruise Services */}
          <Route path="/cruise/all" element={<AllCruises />} />
          <Route path="/cruise/add" element={<AddNewCruise />} />
          <Route path="/cruise/cabin-types" element={<CabinTypes />} />
          <Route path="/cruise/itineraries" element={<Itineraries />} />

          </Route>


        </Routes>
      </AuthProvider>




    </BrowserRouter>
  );
}

export default App;