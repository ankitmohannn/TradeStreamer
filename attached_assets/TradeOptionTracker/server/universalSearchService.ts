import { indiaStockAPI } from './indiaStockAPI';
import { finnhubService } from './finnhubService';

export interface UniversalSearchResult {
  symbol: string;
  name: string;
  assetType: 'STOCK' | 'FOREX' | 'COMMODITY' | 'FUTURES' | 'OPTIONS' | 'INDEX';
  exchange: string;
  price: number;
  change: number;
  changePercent: number;
  isPositive: boolean;
  volume?: number;
  category?: string;
  expiryDate?: string; // For F&O
  strikePrice?: number; // For Options
  optionType?: 'CALL' | 'PUT'; // For Options
}

class UniversalSearchService {
  private readonly STOCK_SYMBOLS = [
    // NIFTY 50 Companies
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', exchange: 'NSE', category: 'Oil & Gas' },
    { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', exchange: 'NSE', category: 'Banking' },
    { symbol: 'INFY', name: 'Infosys Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', exchange: 'NSE', category: 'Banking' },
    { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE', category: 'Banking' },
    { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE', category: 'Banking' },
    { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', exchange: 'NSE', category: 'Telecom' },
    { symbol: 'ITC', name: 'ITC Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', exchange: 'NSE', category: 'Paints' },
    { symbol: 'LT', name: 'Larsen & Toubro Ltd', exchange: 'NSE', category: 'Capital Goods' },
    { symbol: 'AXISBANK', name: 'Axis Bank Ltd', exchange: 'NSE', category: 'Banking' },
    { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', exchange: 'NSE', category: 'Auto' },
    { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'NTPC', name: 'NTPC Ltd', exchange: 'NSE', category: 'Power' },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', exchange: 'NSE', category: 'Auto' },
    { symbol: 'NESTLEIND', name: 'Nestle India Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'ULTRACEMCO', name: 'UltraTech Cement Ltd', exchange: 'NSE', category: 'Cement' },
    { symbol: 'ONGC', name: 'Oil & Natural Gas Corporation Ltd', exchange: 'NSE', category: 'Oil & Gas' },
    { symbol: 'TATASTEEL', name: 'Tata Steel Ltd', exchange: 'NSE', category: 'Steel' },
    { symbol: 'TITAN', name: 'Titan Company Ltd', exchange: 'NSE', category: 'Consumer Goods' },
    { symbol: 'POWERGRID', name: 'Power Grid Corporation of India Ltd', exchange: 'NSE', category: 'Power' },
    { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'M&M', name: 'Mahindra & Mahindra Ltd', exchange: 'NSE', category: 'Auto' },
    { symbol: 'WIPRO', name: 'Wipro Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'JSWSTEEL', name: 'JSW Steel Ltd', exchange: 'NSE', category: 'Steel' },
    { symbol: 'HCLTECH', name: 'HCL Technologies Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'TECHM', name: 'Tech Mahindra Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'HINDALCO', name: 'Hindalco Industries Ltd', exchange: 'NSE', category: 'Metals' },
    { symbol: 'ADANIPORTS', name: 'Adani Ports and Special Economic Zone Ltd', exchange: 'NSE', category: 'Infrastructure' },
    { symbol: 'COALINDIA', name: 'Coal India Ltd', exchange: 'NSE', category: 'Mining' },
    { symbol: 'DRREDDY', name: 'Dr. Reddys Laboratories Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'EICHERMOT', name: 'Eicher Motors Ltd', exchange: 'NSE', category: 'Auto' },
    { symbol: 'GRASIM', name: 'Grasim Industries Ltd', exchange: 'NSE', category: 'Textiles' },
    { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp Ltd', exchange: 'NSE', category: 'Auto' },
    { symbol: 'INDUSINDBK', name: 'IndusInd Bank Ltd', exchange: 'NSE', category: 'Banking' },
    { symbol: 'SBILIFE', name: 'SBI Life Insurance Company Ltd', exchange: 'NSE', category: 'Insurance' },
    { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'DIVISLAB', name: 'Divis Laboratories Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'BRITANNIA', name: 'Britannia Industries Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'CIPLA', name: 'Cipla Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'APOLLOHOSP', name: 'Apollo Hospitals Enterprise Ltd', exchange: 'NSE', category: 'Healthcare' },
    { symbol: 'BPCL', name: 'Bharat Petroleum Corporation Ltd', exchange: 'NSE', category: 'Oil & Gas' },
    { symbol: 'SHRIRAMFIN', name: 'Shriram Finance Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'TATACONSUM', name: 'Tata Consumer Products Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'LTIM', name: 'LTIMindtree Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'ADANIENT', name: 'Adani Enterprises Ltd', exchange: 'NSE', category: 'Infrastructure' },
    { symbol: 'HDFCLIFE', name: 'HDFC Life Insurance Company Ltd', exchange: 'NSE', category: 'Insurance' },
    { symbol: 'SHREECEM', name: 'Shree Cement Ltd', exchange: 'NSE', category: 'Cement' },
    
    // NIFTY Next 50 & Popular Mid-Cap Stocks
    { symbol: 'ADANIGREEN', name: 'Adani Green Energy Ltd', exchange: 'NSE', category: 'Renewable Energy' },
    { symbol: 'ADANITRANS', name: 'Adani Transmission Ltd', exchange: 'NSE', category: 'Power' },
    { symbol: 'AMBUJACEM', name: 'Ambuja Cements Ltd', exchange: 'NSE', category: 'Cement' },
    { symbol: 'BANDHANBNK', name: 'Bandhan Bank Ltd', exchange: 'NSE', category: 'Banking' },
    { symbol: 'BERGEPAINT', name: 'Berger Paints India Ltd', exchange: 'NSE', category: 'Paints' },
    { symbol: 'BIOCON', name: 'Biocon Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'BOSCHLTD', name: 'Bosch Ltd', exchange: 'NSE', category: 'Auto Components' },
    { symbol: 'CHOLAFIN', name: 'Cholamandalam Investment and Finance Company Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'COLPAL', name: 'Colgate Palmolive India Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'CONCOR', name: 'Container Corporation of India Ltd', exchange: 'NSE', category: 'Transportation' },
    { symbol: 'COROMANDEL', name: 'Coromandel International Ltd', exchange: 'NSE', category: 'Fertilizers' },
    { symbol: 'DABUR', name: 'Dabur India Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'DLF', name: 'DLF Ltd', exchange: 'NSE', category: 'Real Estate' },
    { symbol: 'GODREJCP', name: 'Godrej Consumer Products Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'GODREJPROP', name: 'Godrej Properties Ltd', exchange: 'NSE', category: 'Real Estate' },
    { symbol: 'HAVELLS', name: 'Havells India Ltd', exchange: 'NSE', category: 'Electrical Equipment' },
    { symbol: 'HDFC', name: 'Housing Development Finance Corporation Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'ICICIGI', name: 'ICICI Lombard General Insurance Company Ltd', exchange: 'NSE', category: 'Insurance' },
    { symbol: 'ICICIPRULI', name: 'ICICI Prudential Life Insurance Company Ltd', exchange: 'NSE', category: 'Insurance' },
    { symbol: 'IDFCFIRSTB', name: 'IDFC First Bank Ltd', exchange: 'NSE', category: 'Banking' },
    { symbol: 'IGL', name: 'Indraprastha Gas Ltd', exchange: 'NSE', category: 'Gas Distribution' },
    { symbol: 'INDIGO', name: 'InterGlobe Aviation Ltd', exchange: 'NSE', category: 'Airlines' },
    { symbol: 'IOC', name: 'Indian Oil Corporation Ltd', exchange: 'NSE', category: 'Oil & Gas' },
    { symbol: 'IRCTC', name: 'Indian Railway Catering and Tourism Corporation Ltd', exchange: 'NSE', category: 'Transportation' },
    { symbol: 'JINDALSTEL', name: 'Jindal Steel & Power Ltd', exchange: 'NSE', category: 'Steel' },
    { symbol: 'JUBLFOOD', name: 'Jubilant FoodWorks Ltd', exchange: 'NSE', category: 'Restaurants' },
    { symbol: 'LICHSGFIN', name: 'LIC Housing Finance Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'LUPIN', name: 'Lupin Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'MARICO', name: 'Marico Ltd', exchange: 'NSE', category: 'FMCG' },
    { symbol: 'MCDOWELL-N', name: 'United Spirits Ltd', exchange: 'NSE', category: 'Beverages' },
    { symbol: 'MPHASIS', name: 'MPhasis Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'MUTHOOTFIN', name: 'Muthoot Finance Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'NAUKRI', name: 'Info Edge India Ltd', exchange: 'NSE', category: 'Internet' },
    { symbol: 'NMDC', name: 'NMDC Ltd', exchange: 'NSE', category: 'Mining' },
    { symbol: 'OBEROIRLTY', name: 'Oberoi Realty Ltd', exchange: 'NSE', category: 'Real Estate' },
    { symbol: 'PAYTM', name: 'One 97 Communications Ltd', exchange: 'NSE', category: 'FinTech' },
    { symbol: 'PEL', name: 'Piramal Enterprises Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'PERSISTENT', name: 'Persistent Systems Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'PIDILITIND', name: 'Pidilite Industries Ltd', exchange: 'NSE', category: 'Chemicals' },
    { symbol: 'PNBHOUSING', name: 'PNB Housing Finance Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'POLYCAB', name: 'Polycab India Ltd', exchange: 'NSE', category: 'Cables' },
    { symbol: 'PVR', name: 'PVR Ltd', exchange: 'NSE', category: 'Entertainment' },
    { symbol: 'SAIL', name: 'Steel Authority of India Ltd', exchange: 'NSE', category: 'Steel' },
    { symbol: 'SIEMENS', name: 'Siemens Ltd', exchange: 'NSE', category: 'Capital Goods' },
    { symbol: 'TORNTPHARM', name: 'Torrent Pharmaceuticals Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'TVSMOTOR', name: 'TVS Motor Company Ltd', exchange: 'NSE', category: 'Auto' },
    { symbol: 'UBL', name: 'United Breweries Ltd', exchange: 'NSE', category: 'Beverages' },
    { symbol: 'VEDL', name: 'Vedanta Ltd', exchange: 'NSE', category: 'Metals' },
    { symbol: 'VOLTAS', name: 'Voltas Ltd', exchange: 'NSE', category: 'Consumer Durables' },
    { symbol: 'WHIRLPOOL', name: 'Whirlpool of India Ltd', exchange: 'NSE', category: 'Consumer Durables' },
    { symbol: 'ZEEL', name: 'Zee Entertainment Enterprises Ltd', exchange: 'NSE', category: 'Media' },
    
    // Small-Cap & Emerging Companies
    { symbol: 'ASHOKLEY', name: 'Ashok Leyland Ltd', exchange: 'NSE', category: 'Auto' },
    { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto Ltd', exchange: 'NSE', category: 'Auto' },
    { symbol: 'BATAINDIA', name: 'Bata India Ltd', exchange: 'NSE', category: 'Footwear' },
    { symbol: 'CADILAHC', name: 'Cadila Healthcare Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'COFORGE', name: 'Coforge Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'DELTACORP', name: 'Delta Corp Ltd', exchange: 'NSE', category: 'Entertainment' },
    { symbol: 'GLAND', name: 'Gland Pharma Ltd', exchange: 'NSE', category: 'Pharma' },
    { symbol: 'IDEA', name: 'Vodafone Idea Ltd', exchange: 'NSE', category: 'Telecom' },
    { symbol: 'MANAPPURAM', name: 'Manappuram Finance Ltd', exchange: 'NSE', category: 'Financial Services' },
    { symbol: 'MINDTREE', name: 'Mindtree Ltd', exchange: 'NSE', category: 'IT Services' },
    { symbol: 'MOTHERSON', name: 'Motherson Sumi Wiring India Ltd', exchange: 'NSE', category: 'Auto Components' },
    { symbol: 'NATIONALUM', name: 'National Aluminium Company Ltd', exchange: 'NSE', category: 'Metals' },
    { symbol: 'PRESTIGE', name: 'Prestige Estates Projects Ltd', exchange: 'NSE', category: 'Real Estate' },
    { symbol: 'SPICEJET', name: 'SpiceJet Ltd', exchange: 'NSE', category: 'Airlines' },
    { symbol: 'WELCORP', name: 'Welspun Corp Ltd', exchange: 'NSE', category: 'Steel' },
    { symbol: 'ZOMATO', name: 'Zomato Ltd', exchange: 'NSE', category: 'Food Delivery' },
    
    // BSE Listed Companies
    { symbol: 'BAJAJHLDNG', name: 'Bajaj Holdings & Investment Ltd', exchange: 'BSE', category: 'Financial Services' },
    { symbol: 'HINDCOPPER', name: 'Hindustan Copper Ltd', exchange: 'BSE', category: 'Metals' },
    { symbol: 'HINDZINC', name: 'Hindustan Zinc Ltd', exchange: 'BSE', category: 'Metals' },
    { symbol: 'RCOM', name: 'Reliance Communications Ltd', exchange: 'BSE', category: 'Telecom' }
  ];

  private readonly FOREX_PAIRS = [
    // Major Currency Pairs (vs INR)
    { symbol: 'USDINR', name: 'US Dollar / Indian Rupee', exchange: 'NSE', category: 'Major' },
    { symbol: 'EURINR', name: 'Euro / Indian Rupee', exchange: 'NSE', category: 'Major' },
    { symbol: 'GBPINR', name: 'British Pound / Indian Rupee', exchange: 'NSE', category: 'Major' },
    { symbol: 'JPYINR', name: 'Japanese Yen / Indian Rupee', exchange: 'NSE', category: 'Major' },
    
    // Minor Currency Pairs (vs INR)
    { symbol: 'CADINR', name: 'Canadian Dollar / Indian Rupee', exchange: 'NSE', category: 'Minor' },
    { symbol: 'AUDINR', name: 'Australian Dollar / Indian Rupee', exchange: 'NSE', category: 'Minor' },
    { symbol: 'CHFINR', name: 'Swiss Franc / Indian Rupee', exchange: 'NSE', category: 'Minor' },
    { symbol: 'SGDINR', name: 'Singapore Dollar / Indian Rupee', exchange: 'NSE', category: 'Minor' },
    { symbol: 'NZDINR', name: 'New Zealand Dollar / Indian Rupee', exchange: 'NSE', category: 'Minor' },
    { symbol: 'SEKINR', name: 'Swedish Krona / Indian Rupee', exchange: 'NSE', category: 'Minor' },
    { symbol: 'NOKINR', name: 'Norwegian Krone / Indian Rupee', exchange: 'NSE', category: 'Minor' },
    { symbol: 'DKKINR', name: 'Danish Krone / Indian Rupee', exchange: 'NSE', category: 'Minor' },
    
    // Emerging Market Currencies (vs INR)
    { symbol: 'CNYINR', name: 'Chinese Yuan / Indian Rupee', exchange: 'NSE', category: 'Emerging' },
    { symbol: 'HKDINR', name: 'Hong Kong Dollar / Indian Rupee', exchange: 'NSE', category: 'Emerging' },
    { symbol: 'TWDINR', name: 'Taiwan Dollar / Indian Rupee', exchange: 'NSE', category: 'Emerging' },
    { symbol: 'KRWINR', name: 'South Korean Won / Indian Rupee', exchange: 'NSE', category: 'Emerging' },
    { symbol: 'THBINR', name: 'Thai Baht / Indian Rupee', exchange: 'NSE', category: 'Emerging' },
    { symbol: 'MYRINR', name: 'Malaysian Ringgit / Indian Rupee', exchange: 'NSE', category: 'Emerging' },
    { symbol: 'IDRINR', name: 'Indonesian Rupiah / Indian Rupee', exchange: 'NSE', category: 'Emerging' },
    { symbol: 'PHPINR', name: 'Philippine Peso / Indian Rupee', exchange: 'NSE', category: 'Emerging' },
    
    // Middle East & Commodity Currencies (vs INR)
    { symbol: 'AEDINR', name: 'UAE Dirham / Indian Rupee', exchange: 'NSE', category: 'Commodity' },
    { symbol: 'SARINR', name: 'Saudi Riyal / Indian Rupee', exchange: 'NSE', category: 'Commodity' },
    { symbol: 'RURINR', name: 'Russian Ruble / Indian Rupee', exchange: 'NSE', category: 'Commodity' },
    { symbol: 'ZARINR', name: 'South African Rand / Indian Rupee', exchange: 'NSE', category: 'Commodity' },
    { symbol: 'BRLINR', name: 'Brazilian Real / Indian Rupee', exchange: 'NSE', category: 'Commodity' },
    
    // Major Cross Currency Pairs (without INR)
    { symbol: 'EURUSD', name: 'Euro / US Dollar', exchange: 'FOREX', category: 'Major Cross' },
    { symbol: 'GBPUSD', name: 'British Pound / US Dollar', exchange: 'FOREX', category: 'Major Cross' },
    { symbol: 'USDJPY', name: 'US Dollar / Japanese Yen', exchange: 'FOREX', category: 'Major Cross' },
    { symbol: 'USDCHF', name: 'US Dollar / Swiss Franc', exchange: 'FOREX', category: 'Major Cross' },
    { symbol: 'AUDUSD', name: 'Australian Dollar / US Dollar', exchange: 'FOREX', category: 'Major Cross' },
    { symbol: 'USDCAD', name: 'US Dollar / Canadian Dollar', exchange: 'FOREX', category: 'Major Cross' },
    { symbol: 'NZDUSD', name: 'New Zealand Dollar / US Dollar', exchange: 'FOREX', category: 'Major Cross' },
    
    // Currency Indices
    { symbol: 'DXY', name: 'US Dollar Index', exchange: 'FOREX', category: 'Index' },
    { symbol: 'EXY', name: 'Euro Currency Index', exchange: 'FOREX', category: 'Index' },
    { symbol: 'JXY', name: 'Japanese Yen Index', exchange: 'FOREX', category: 'Index' }
  ];

  private readonly COMMODITIES = [
    // Precious Metals
    { symbol: 'GOLD', name: 'Gold', exchange: 'MCX', category: 'Precious Metals' },
    { symbol: 'GOLDMINI', name: 'Gold Mini', exchange: 'MCX', category: 'Precious Metals' },
    { symbol: 'GOLDPETAL', name: 'Gold Petal', exchange: 'MCX', category: 'Precious Metals' },
    { symbol: 'SILVER', name: 'Silver', exchange: 'MCX', category: 'Precious Metals' },
    { symbol: 'SILVERMINI', name: 'Silver Mini', exchange: 'MCX', category: 'Precious Metals' },
    { symbol: 'SILVERMIC', name: 'Silver Micro', exchange: 'MCX', category: 'Precious Metals' },
    { symbol: 'PLATINUM', name: 'Platinum', exchange: 'MCX', category: 'Precious Metals' },
    { symbol: 'PALLADIUM', name: 'Palladium', exchange: 'MCX', category: 'Precious Metals' },
    
    // Energy Commodities
    { symbol: 'CRUDE', name: 'Crude Oil', exchange: 'MCX', category: 'Energy' },
    { symbol: 'CRUDEOILM', name: 'Crude Oil Mini', exchange: 'MCX', category: 'Energy' },
    { symbol: 'NATURALGAS', name: 'Natural Gas', exchange: 'MCX', category: 'Energy' },
    { symbol: 'NATURALGASM', name: 'Natural Gas Mini', exchange: 'MCX', category: 'Energy' },
    { symbol: 'HEATING OIL', name: 'Heating Oil', exchange: 'MCX', category: 'Energy' },
    { symbol: 'GASOLINE', name: 'Gasoline', exchange: 'MCX', category: 'Energy' },
    { symbol: 'RBOB', name: 'RBOB Gasoline', exchange: 'COMEX', category: 'Energy' },
    { symbol: 'WTI', name: 'WTI Crude Oil', exchange: 'NYMEX', category: 'Energy' },
    { symbol: 'BRENT', name: 'Brent Crude Oil', exchange: 'ICE', category: 'Energy' },
    
    // Base Metals
    { symbol: 'COPPER', name: 'Copper', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'COPPERMINI', name: 'Copper Mini', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'ZINC', name: 'Zinc', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'ZINCMINI', name: 'Zinc Mini', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'ALUMINIUM', name: 'Aluminium', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'ALUMINIMINI', name: 'Aluminium Mini', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'LEAD', name: 'Lead', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'LEADMINI', name: 'Lead Mini', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'NICKEL', name: 'Nickel', exchange: 'MCX', category: 'Base Metals' },
    { symbol: 'TIN', name: 'Tin', exchange: 'MCX', category: 'Base Metals' },
    
    // Agricultural Products
    { symbol: 'COTTON', name: 'Cotton', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'COTTONCAKL', name: 'Cotton Cake Akola', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'KAPAS', name: 'Kapas', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'CASTOR', name: 'Castor Seed', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'CASTORSEED', name: 'Castor Seed', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'GUAR', name: 'Guar Seed', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'GUARGUM', name: 'Guar Gum', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'GUARSEED', name: 'Guar Seed', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'WHEAT', name: 'Wheat', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'RICE', name: 'Rice', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'MAIZE', name: 'Maize', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'SOYBEAN', name: 'Soybean', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'SOYOIL', name: 'Soybean Oil', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'SOYMEAL', name: 'Soybean Meal', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'MUSTARD', name: 'Mustard Seed', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'RAPESEED', name: 'Rapeseed', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'PALM OIL', name: 'Palm Oil', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'CRUDPALMOIL', name: 'Crude Palm Oil', exchange: 'MCX', category: 'Agriculture' },
    { symbol: 'REFINEDPALM', name: 'Refined Palm Oil', exchange: 'MCX', category: 'Agriculture' },
    
    // Spices & Essential Oils
    { symbol: 'MENTHAOIL', name: 'Mentha Oil', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'CARDAMOM', name: 'Cardamom', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'TURMERIC', name: 'Turmeric', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'CORIANDER', name: 'Coriander', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'CUMIN', name: 'Cumin', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'FENUGREEK', name: 'Fenugreek', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'FENNEL', name: 'Fennel', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'AJWAIN', name: 'Ajwain', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'KALONJI', name: 'Kalonji', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'PEPPER', name: 'Black Pepper', exchange: 'MCX', category: 'Spices & Oils' },
    { symbol: 'REDCHILI', name: 'Red Chili', exchange: 'MCX', category: 'Spices & Oils' },
    
    // Pulses & Grains  
    { symbol: 'CHANA', name: 'Chana (Chickpea)', exchange: 'MCX', category: 'Pulses & Grains' },
    { symbol: 'MASUR', name: 'Masur (Lentil)', exchange: 'MCX', category: 'Pulses & Grains' },
    { symbol: 'URAD', name: 'Urad Dal', exchange: 'MCX', category: 'Pulses & Grains' },
    { symbol: 'MOONG', name: 'Moong Dal', exchange: 'MCX', category: 'Pulses & Grains' },
    { symbol: 'ARHAR', name: 'Arhar (Tur Dal)', exchange: 'MCX', category: 'Pulses & Grains' },
    { symbol: 'BARLEY', name: 'Barley', exchange: 'MCX', category: 'Pulses & Grains' },
    { symbol: 'JOWAR', name: 'Jowar (Sorghum)', exchange: 'MCX', category: 'Pulses & Grains' },
    { symbol: 'BAJRA', name: 'Bajra (Pearl Millet)', exchange: 'MCX', category: 'Pulses & Grains' },
    
    // International Commodities
    { symbol: 'CORN', name: 'Corn', exchange: 'CBOT', category: 'International Grains' },
    { symbol: 'SOYBEANS', name: 'Soybeans', exchange: 'CBOT', category: 'International Grains' },
    { symbol: 'WHEAT_US', name: 'US Wheat', exchange: 'CBOT', category: 'International Grains' },
    { symbol: 'SUGAR', name: 'Sugar', exchange: 'ICE', category: 'International Soft' },
    { symbol: 'COFFEE', name: 'Coffee', exchange: 'ICE', category: 'International Soft' },
    { symbol: 'COCOA', name: 'Cocoa', exchange: 'ICE', category: 'International Soft' },
    { symbol: 'LUMBER', name: 'Lumber', exchange: 'CME', category: 'International Building' },
    { symbol: 'LEAN HOGS', name: 'Lean Hogs', exchange: 'CME', category: 'International Livestock' },
    { symbol: 'CATTLE', name: 'Live Cattle', exchange: 'CME', category: 'International Livestock' },
    
    // Commodity Indices
    { symbol: 'DJP', name: 'DJ UBS Commodity Index', exchange: 'NYSE', category: 'Commodity Index' },
    { symbol: 'GSCI', name: 'Goldman Sachs Commodity Index', exchange: 'S&P', category: 'Commodity Index' },
    { symbol: 'CRB', name: 'CRB Commodity Index', exchange: 'Thomson Reuters', category: 'Commodity Index' }
  ];

  private readonly INDICES = [
    { symbol: 'NIFTY', name: 'NIFTY 50', exchange: 'NSE' },
    { symbol: 'SENSEX', name: 'BSE SENSEX', exchange: 'BSE' },
    { symbol: 'BANKNIFTY', name: 'NIFTY Bank', exchange: 'NSE' },
    { symbol: 'FINNIFTY', name: 'NIFTY Financial Services', exchange: 'NSE' },
    { symbol: 'NIFTYMIDCAP', name: 'NIFTY Midcap 100', exchange: 'NSE' },
    { symbol: 'NIFTYSMALLCAP', name: 'NIFTY Smallcap 100', exchange: 'NSE' },
    { symbol: 'NIFTYIT', name: 'NIFTY IT', exchange: 'NSE' },
    { symbol: 'NIFTYPHARMA', name: 'NIFTY Pharma', exchange: 'NSE' },
    { symbol: 'NIFTYAUTO', name: 'NIFTY Auto', exchange: 'NSE' },
    { symbol: 'NIFTYMETAL', name: 'NIFTY Metal', exchange: 'NSE' },
  ];

  // Generate F&O contracts dynamically
  private generateFuturesOptions(): Array<{ symbol: string; name: string; exchange: string; expiryDate?: string; strikePrice?: number; optionType?: 'CALL' | 'PUT' }> {
    const fnoContracts: Array<{ symbol: string; name: string; exchange: string; expiryDate?: string; strikePrice?: number; optionType?: 'CALL' | 'PUT' }> = [];
    
    // Current and next month expiry dates
    const currentMonth = new Date();
    const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
    const currentExpiry = this.getLastThursday(currentMonth);
    const nextExpiry = this.getLastThursday(nextMonth);

    // Popular F&O stocks
    const fnoStocks = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'SBIN', 'BHARTIARTL', 'ITC'];
    
    fnoStocks.forEach(stock => {
      // Futures
      fnoContracts.push({
        symbol: `${stock}${currentExpiry.getMonth() + 1}FUT`,
        name: `${stock} ${currentExpiry.toLocaleString('en-US', { month: 'short' })} Future`,
        exchange: 'NSE',
        expiryDate: currentExpiry.toISOString().split('T')[0]
      });

      // Options - ATM strikes
      const atmPrice = this.getATMPrice(stock);
      [-200, -100, 0, 100, 200].forEach(offset => {
        const strike = atmPrice + offset;
        ['CALL', 'PUT'].forEach(optionType => {
          fnoContracts.push({
            symbol: `${stock}${currentExpiry.getMonth() + 1}${strike}${optionType === 'CALL' ? 'C' : 'P'}E`,
            name: `${stock} ${currentExpiry.toLocaleString('en-US', { month: 'short' })} ${strike} ${optionType}`,
            exchange: 'NSE',
            expiryDate: currentExpiry.toISOString().split('T')[0],
            strikePrice: strike,
            optionType: optionType as 'CALL' | 'PUT'
          });
        });
      });
    });

    // Index F&O
    ['NIFTY', 'BANKNIFTY', 'FINNIFTY'].forEach(index => {
      fnoContracts.push({
        symbol: `${index}${currentExpiry.getMonth() + 1}FUT`,
        name: `${index} ${currentExpiry.toLocaleString('en-US', { month: 'short' })} Future`,
        exchange: 'NSE',
        expiryDate: currentExpiry.toISOString().split('T')[0]
      });
    });

    return fnoContracts;
  }

  private getLastThursday(date: Date): Date {
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    const lastThursday = new Date(lastDay);
    lastThursday.setDate(lastDay.getDate() - ((lastDay.getDay() + 3) % 7));
    return lastThursday;
  }

  private getATMPrice(symbol: string): number {
    const prices: { [key: string]: number } = {
      'RELIANCE': 2450,
      'TCS': 3280,
      'HDFCBANK': 1650,
      'INFY': 1540,
      'ICICIBANK': 1280,
      'SBIN': 850,
      'BHARTIARTL': 1550,
      'ITC': 460,
    };
    return prices[symbol] || 1000;
  }

  async searchAll(query: string, limit: number = 20): Promise<UniversalSearchResult[]> {
    const results: UniversalSearchResult[] = [];
    const searchTerm = query.toLowerCase().trim();

    if (searchTerm.length < 2) return results;

    try {
      // Search Stocks
      const stockMatches = this.STOCK_SYMBOLS.filter(stock => 
        stock.symbol.toLowerCase().includes(searchTerm) || 
        stock.name.toLowerCase().includes(searchTerm)
      ).slice(0, 8);

      for (const stock of stockMatches) {
        try {
          // Try Finnhub API first for real data
          const finnhubData = await finnhubService.getStockQuote(stock.symbol);
          if (finnhubData) {
            results.push({
              symbol: finnhubData.symbol,
              name: finnhubData.name,
              assetType: 'STOCK',
              exchange: stock.exchange,
              price: finnhubData.price,
              change: finnhubData.change,
              changePercent: finnhubData.changePercent,
              isPositive: finnhubData.isPositive,
              volume: finnhubData.volume
            });
            continue;
          }

          // Fallback to India Stock API for real Indian market data
          const quote = await indiaStockAPI.getStockQuote(stock.symbol);
          if (quote) {
            results.push({
              symbol: stock.symbol,
              name: stock.name,
              assetType: 'STOCK',
              exchange: stock.exchange,
              price: quote.lastPrice,
              change: quote.change,
              changePercent: quote.changePercent,
              isPositive: quote.change >= 0,
              volume: quote.volume
            });
          }
        } catch (error) {
          console.error(`Error fetching real data for ${stock.symbol} in search:`, error);
          // Skip this stock instead of showing fake data
        }
      }

      // Search Forex - using real Finnhub API data only
      const forexMatches = this.FOREX_PAIRS.filter(pair => 
        pair.symbol.toLowerCase().includes(searchTerm) || 
        pair.name.toLowerCase().includes(searchTerm)
      ).slice(0, 4);

      for (const pair of forexMatches) {
        try {
          const forexData = await finnhubService.getForexRate(pair.symbol);
          if (forexData) {
            results.push({
              symbol: forexData.symbol,
              name: forexData.name,
              assetType: 'FOREX',
              exchange: pair.exchange,
              price: forexData.price,
              change: forexData.change,
              changePercent: forexData.changePercent,
              isPositive: forexData.isPositive,
              category: pair.category
            });
          }
        } catch (error) {
          console.error(`Error fetching real forex data for ${pair.symbol} in search:`, error);
          // Skip this forex pair instead of showing fake data
        }
      }

      // Search Commodities - skip for now until real commodity API is available
      // Note: Finnhub has limited commodity data, would need specialized commodity APIs
      // Commodities require different data sources like CME, ICE, MCX APIs
      console.log('Commodity search skipped - real-time commodity data requires specialized APIs beyond Finnhub');

      // Search Indices - skip for now until real index API is available  
      // Note: Index data requires NSE/BSE direct APIs or specialized index data providers
      console.log('Index search skipped - real-time index data requires direct exchange APIs');

      // Search F&O - skip for now until real F&O API is available
      // Note: F&O data requires NSE direct APIs or specialized derivatives data providers  
      console.log('F&O search skipped - real-time F&O data requires NSE derivatives APIs');

    } catch (error) {
      console.error('Search error:', error);
    }

    return results.slice(0, limit);
  }

  private getRealisticPrice(symbol: string): number {
    const basePrices: { [key: string]: number } = {
      'RELIANCE': 2461, 'TCS': 3277, 'HDFCBANK': 1649, 'INFY': 1544,
      'HINDUNILVR': 2680, 'ICICIBANK': 1284, 'KOTAKBANK': 1790, 'SBIN': 851,
      'BHARTIARTL': 1557, 'ITC': 462, 'ASIANPAINT': 2890, 'LT': 3456
    };
    const basePrice = basePrices[symbol] || Math.floor(Math.random() * 2000) + 100;
    return basePrice + (Math.random() - 0.5) * 20;
  }

  private getForexPrice(symbol: string): number {
    const basePrices: { [key: string]: number } = {
      'USDINR': 84.25, 'EURINR': 91.45, 'GBPINR': 106.32, 'JPYINR': 0.57
    };
    return basePrices[symbol] || 80 + Math.random() * 20;
  }

  private getCommodityPrice(symbol: string): number {
    const basePrices: { [key: string]: number } = {
      'GOLD': 72850, 'SILVER': 86420, 'CRUDE': 6485, 'NATURALGAS': 298,
      'COPPER': 825, 'ZINC': 284, 'ALUMINIUM': 234
    };
    return basePrices[symbol] || Math.floor(Math.random() * 1000) + 100;
  }

  private getIndexPrice(symbol: string): number {
    const basePrices: { [key: string]: number } = {
      'NIFTY': 23272, 'SENSEX': 76693, 'BANKNIFTY': 48456, 'FINNIFTY': 23845
    };
    return basePrices[symbol] || 20000 + Math.random() * 5000;
  }

  private getOptionPrice(): number {
    return Math.floor(Math.random() * 500) + 10;
  }

  private getRandomChange(): number {
    return (Math.random() - 0.5) * 100;
  }

  private getRandomChangePercent(): number {
    return (Math.random() - 0.5) * 5;
  }
}

export const universalSearchService = new UniversalSearchService();