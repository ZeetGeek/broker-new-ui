/**
 * Shared icon registry — Tabler only.
 *
 * Import icons from here, never from `lucide-react` or `@tabler/icons-react`
 * directly. If shadcn re-adds Lucide under `components/ui/`, remap to this
 * file.
 *
 * Product actions that must never drift:
 *   WhatsAppIcon · CallIcon · MailIcon
 *
 * Everything else is re-exported under the familiar short names used across
 * the app (Search, MapPin, Check, …) so call sites stay readable.
 *
 * To add an icon: import the Tabler `Icon*` above, then either export a
 * semantic name (preferred for product actions) or a short alias below.
 * Generated via: node scripts/generate-icons-module.mjs
 */

import { forwardRef, memo } from "react";

export { IconFlag as Flag, IconFlagFilled as FlagFilled } from "@tabler/icons-react";

import { Icon as IconifyIcon, type IconProps as IconifyProps } from "@iconify/react";
import { Icon as OfflineIcon } from "@iconify/react/offline";
import type { IconProps, TablerIcon } from "@tabler/icons-react";
import { IconBrandMailgun } from "@tabler/icons-react";

import notificationIcons from "./notification-icons.json";
import propertyMenuIcons from "./property-menu-icons.json";
import toastStatusIcons from "./toast-status-icons.json";

export type ToastStatusGlyph = keyof typeof toastStatusIcons.icons;

const TOAST_STATUS_ICON_DATA = Object.fromEntries(
    Object.entries(toastStatusIcons.icons).map(([name, icon]) => [
        name,
        { ...icon, width: toastStatusIcons.width, height: toastStatusIcons.height },
    ]),
) as Record<ToastStatusGlyph, IconifyProps["icon"]>;

/**
 * Explicit Fluent Color toast glyphs, bundled locally for offline rendering.
 *
 * Memoised on purpose. These glyphs carry gradient ids, and Iconify rewrites
 * them to fresh unique ids on every render. Inside a react-hot-toast that DOM
 * change re-triggers the toast's height observer, which re-renders the toast:
 * a loop that hogs the main thread for the toast's whole lifetime and stalls
 * route changes (e.g. login → dashboard).
 */
export const ToastStatusIcon = memo(function ToastStatusIcon({
    name,
    ...props
}: Omit<IconifyProps, "icon"> & { name: ToastStatusGlyph }) {
    return (
        <OfflineIcon
            icon={TOAST_STATUS_ICON_DATA[name]}
            width={24}
            height={24}
            data-icon={`fluent-color:${name}`}
            {...props}
        />
    );
});

export type NotificationGlyph = keyof typeof notificationIcons;

/** Bundled Iconify Tabler icons for the notification panel. */
export function NotificationIcon({
    name,
    ...props
}: Omit<IconifyProps, "icon"> & { name: NotificationGlyph }) {
    return <OfflineIcon icon={notificationIcons[name]} width={20} height={20} {...props} />;
}

/** Bundled Tabler glyphs for property menus; no icon-service request on open. */
export function PropertyMenuIcon({
    name,
    ...props
}: Omit<IconifyProps, "icon"> & { name: keyof typeof propertyMenuIcons }) {
    return <OfflineIcon icon={propertyMenuIcons[name]} width={18} height={18} {...props} />;
}

/** Lost deals use the bundled Iconify Tabler circle-x glyph everywhere. */
export const LostIcon = forwardRef<SVGSVGElement, IconProps>(function LostIcon(
    { size = 24, stroke: _stroke, onLoad: _onLoad, rotate: _rotate, ...props },
    ref,
) {
    return (
        <OfflineIcon
            ref={ref}
            icon={propertyMenuIcons.lost}
            width={size}
            height={size}
            {...props}
            mode="svg"
        />
    );
});

/** Contact tab icons use Tabler glyphs through Iconify. */
export const ClientsTabIcon = forwardRef<SVGSVGElement, IconProps>(function ClientsTabIcon(
    { size = 24, stroke: _stroke, onLoad: _onLoad, rotate: _rotate, ...props },
    ref,
) {
    return (
        <IconifyIcon
            ref={ref}
            icon="tabler:users-group"
            width={size}
            height={size}
            {...props}
            mode="svg"
        />
    );
});

export const OwnersTabIcon = forwardRef<SVGSVGElement, IconProps>(function OwnersTabIcon(
    { size = 24, stroke: _stroke, onLoad: _onLoad, rotate: _rotate, ...props },
    ref,
) {
    return (
        <IconifyIcon
            ref={ref}
            icon="tabler:user-key"
            width={size}
            height={size}
            {...props}
            mode="svg"
        />
    );
});

// Social marks use the same Tabler glyph family through Iconify.
type SocialIconProps = Omit<IconifyProps, "icon">;
export const InstagramIcon = (props: SocialIconProps) => (
    <IconifyIcon icon="tabler:brand-instagram" {...props} />
);
export const FacebookIcon = (props: SocialIconProps) => (
    <IconifyIcon icon="tabler:brand-facebook" {...props} />
);
export const LinkedInIcon = (props: SocialIconProps) => (
    <IconifyIcon icon="tabler:brand-linkedin" {...props} />
);

/** Icon component type — use instead of LucideIcon. */
export type AppIcon = TablerIcon;
export const EmailFieldIcon = IconBrandMailgun;
export const PasswordIcon = IconLock;
export type { IconProps };

import {
    IconActivity,
    IconAddressBook,
    IconAdjustmentsHorizontal,
    IconAlertCircle,
    IconAlertTriangle,
    IconArmchair,
    IconArrowBackUp,
    IconArrowLeft,
    IconArrowRight,
    IconArrowsDownUp,
    IconArrowsLeftRight,
    IconArrowsMaximize,
    IconArrowsMove,
    IconArrowsVertical,
    IconAward,
    IconBan,
    IconBarbell,
    IconBath,
    IconBed,
    IconBedFlat,
    IconBell,
    IconBellRinging,
    IconBike,
    IconBolt,
    IconBook,
    IconBookmark,
    IconBooks,
    IconBrandWhatsapp,
    IconBriefcase,
    IconBuilding,
    IconBuildingBank,
    IconBuildingChurch,
    IconBuildingFactory,
    IconBuildingHospital,
    IconBuildingSkyscraper,
    IconBuildingStore,
    IconBuildingWarehouse,
    IconBus,
    IconCalendar,
    IconCalendarCheck,
    IconCalendarPlus,
    IconCalendarStats,
    IconCalendarTime,
    IconCalendarWeek,
    IconCamera,
    IconCar,
    IconChartBar,
    IconCheck,
    IconChecks,
    IconChevronDown,
    IconChevronLeft,
    IconChevronRight,
    IconChevronsLeft,
    IconChevronsRight,
    IconChevronUp,
    IconCircle,
    IconCircleArrowDown,
    IconCircleCheck,
    IconCircleOff,
    IconCircleX,
    IconClock,
    IconClockOff,
    IconCoins,
    IconCommand,
    IconCompass,
    IconCopy,
    IconCreditCardOff,
    IconCrop,
    IconCrosshair,
    IconCurrency,
    IconCurrencyDirham,
    IconCurrencyDollar,
    IconCurrencyDollarAustralian,
    IconCurrencyDollarCanadian,
    IconCurrencyDollarSingapore,
    IconCurrencyEuro,
    IconCurrencyPound,
    IconCurrencyRenminbi,
    IconCurrencyRiyal,
    IconCurrencyRupee,
    IconCurrencyRupeeNepalese,
    IconCurrencyTaka,
    IconCurrencyYen,
    IconDeviceDesktop,
    IconDeviceGamepad2,
    IconDeviceMobile,
    IconDoor,
    IconDoorEnter,
    IconDots,
    IconDotsVertical,
    IconDownload,
    IconDroplet,
    IconEqual,
    IconExternalLink,
    IconEye,
    IconEyeOff,
    IconFence,
    IconFile,
    IconFileSpreadsheet,
    IconFileText,
    IconFlame,
    IconGasStation,
    IconGift,
    IconGripVertical,
    IconHash,
    IconHeartHandshake,
    IconHelpCircle,
    IconHistory,
    IconHome,
    IconHourglass,
    IconInbox,
    IconInfoCircle,
    IconKey,
    IconKeyboard,
    IconLayersIntersect,
    IconLayoutDashboard,
    IconLayoutGrid,
    IconLayoutNavbar,
    IconLayoutSidebar,
    IconLayoutSidebarRight,
    IconLeaf,
    IconLifebuoy,
    IconLink,
    IconList,
    IconListCheck,
    IconLock,
    IconLogout,
    IconMail,
    IconMailCheck,
    IconMailOpened,
    IconMap,
    IconMap2,
    IconMapPin,
    IconMapPinOff,
    IconMaximize,
    IconMenu2,
    IconMessage,
    IconMessageCircle,
    IconMicrophone,
    IconMinus,
    IconMoodKid,
    IconMoodSmile,
    IconMoon,
    IconNavigation,
    IconNote,
    IconPackage,
    IconPackageExport,
    IconPaperclip,
    IconParking,
    IconPaw,
    IconPencil,
    IconPhone,
    IconPhoto,
    IconPhotoPlus,
    IconPhotoUp,
    IconPill,
    IconPin,
    IconPinFilled,
    IconPinnedOff,
    IconPlane,
    IconPlayerPause,
    IconPlayerPlay,
    IconPlus,
    IconPool,
    IconReceipt,
    IconRefresh,
    IconRepeat,
    IconRepeatOnce,
    IconRestore,
    IconRocket,
    IconRosetteDiscount,
    IconRosetteDiscountCheck,
    IconRotate2,
    IconRotateClockwise,
    IconRoute,
    IconRuler,
    IconScale,
    IconSchool,
    IconScissors,
    IconSearch,
    IconSelector,
    IconSend,
    IconServer,
    IconSettings,
    IconShare,
    IconShare2,
    IconShield,
    IconShieldCheck,
    IconShieldExclamation,
    IconShieldQuestion,
    IconShirt,
    IconShoppingBag,
    IconSofa,
    IconSparkles,
    IconSpeakerphone,
    IconSquarePlus,
    IconSun,
    IconSunrise,
    IconSunWind,
    IconTag,
    IconTags,
    IconThumbDown,
    IconToolsKitchen,
    IconToolsKitchen2,
    IconTrain,
    IconTrash,
    IconTrees,
    IconTrendingDown,
    IconTrendingUp,
    IconTruck,
    IconTypography,
    IconUpload,
    IconUser,
    IconUserCheck,
    IconUserCircle,
    IconUserMinus,
    IconUserPlus,
    IconUsers,
    IconUserSearch,
    IconUsersGroup,
    IconUserX,
    IconVideo,
    IconView360,
    IconWalk,
    IconWallet,
    IconWifiOff,
    IconWind,
    IconWorld,
    IconX,
} from "@tabler/icons-react";

/**
 * Semantic product icons — prefer these for contact / channel actions so the
 * glyph stays identical everywhere (cards, menus, boards, visit rows).
 */
export const WhatsAppIcon = IconBrandWhatsapp;
export const CallIcon = IconPhone;
export const MailIcon = IconMail;

export const Activity = IconActivity;
export const AlertCircle = IconAlertCircle;
export const AlertTriangle = IconAlertTriangle;
export const Armchair = IconArmchair;
export const ArrowDownUp = IconArrowsDownUp;
export const ArrowLeft = IconArrowLeft;
export const ArrowRight = IconArrowRight;
export const ArrowRightLeft = IconArrowsLeftRight;
export const Award = IconAward;
export const Baby = IconMoodKid;
export const BadgeCheck = IconRosetteDiscountCheck;
export const BadgePercent = IconRosetteDiscount;
export const Ban = IconBan;
export const Bath = IconBath;
export const Bed = IconBed;
export const BedDouble = IconBedFlat;
export const Bell = IconBell;
export const BellRing = IconBellRinging;
export const Bike = IconBike;
export const Bookmark = IconBookmark;
export const BookOpen = IconBook;
export const Briefcase = IconBriefcase;
export const Building = IconBuilding;
export const Building2 = IconBuildingSkyscraper;
export const Bus = IconBus;
export const Calendar = IconCalendar;
export const CalendarCheck = IconCalendarCheck;
export const CalendarClock = IconCalendarTime;
export const CalendarDays = IconCalendarWeek;
export const CalendarIcon = IconCalendar;
export const CalendarPlus = IconCalendarPlus;
export const CalendarRange = IconCalendarStats;
export const Camera = IconCamera;
export const Car = IconCar;
export const ChartBar = IconChartBar;
export const Check = IconCheck;
export const CheckCheck = IconChecks;
export const CheckCircle2 = IconCircleCheck;
export const CheckIcon = IconCheck;
export const ChevronDown = IconChevronDown;
export const ChevronDownIcon = IconChevronDown;
export const ChevronLeft = IconChevronLeft;
export const ChevronLeftIcon = IconChevronLeft;
export const ChevronRight = IconChevronRight;
export const ChevronRightIcon = IconChevronRight;
export const ChevronsLeft = IconChevronsLeft;
export const ChevronsRight = IconChevronsRight;
export const ChevronsUpDownIcon = IconSelector;
export const ChevronUpIcon = IconChevronUp;
export const Church = IconBuildingChurch;
export const Circle = IconCircle;
export const CircleAlert = IconAlertCircle;
export const CircleCheck = IconCircleCheck;
export const CircleCheckBig = IconCircleCheck;
export const CircleDollarSign = IconCurrencyDollar;
export const CircleHelp = IconHelpCircle;
export const CircleSlash = IconCircleOff;
export const CircleX = IconCircleX;
export const Clock = IconClock;
export const Clock3 = IconClock;
export const CloudSun = IconSunWind;
export const Command = IconCommand;
export const Compass = IconCompass;
export const Contact = IconAddressBook;
export const Copy = IconCopy;
export const CreditCardOff = IconCreditCardOff;
export const CropIcon = IconCrop;
export const RestoreIcon = IconRestore;
export const Crosshair = IconCrosshair;
export const DoorClosed = IconDoor;
export const DoorOpen = IconDoorEnter;
export const Download = IconDownload;
export const Droplets = IconDroplet;
export const Dumbbell = IconBarbell;
export const Ellipsis = IconDots;
export const Equal = IconEqual;
export const Expand = IconArrowsMaximize;
export const ExternalLink = IconExternalLink;
export const Eye = IconEye;
export const EyeOff = IconEyeOff;
export const Factory = IconBuildingFactory;
export const Fence = IconFence;
export const File = IconFile;
export const FileImage = IconPhoto;
export const FileSpreadsheet = IconFileSpreadsheet;
export const FileText = IconFileText;
export const Flame = IconFlame;
export const Fuel = IconGasStation;
export const Gamepad2 = IconDeviceGamepad2;
export const Gift = IconGift;
export const Globe2 = IconWorld;
export const GraduationCap = IconSchool;
export const GripVertical = IconGripVertical;
export const HandCoins = IconCoins;
export const Handshake = IconHeartHandshake;
export const Hash = IconHash;
export const HeartHandshake = IconHeartHandshake;
export const History = IconHistory;
export const Home = IconHome;
export const Hospital = IconBuildingHospital;
export const Hotel = IconBuilding;
export const Hourglass = IconHourglass;
export const ImageIcon = IconPhoto;
export const ImagePlus = IconPhotoPlus;
export const Images = IconPhoto;
export const ImageUp = IconPhotoUp;
export const Inbox = IconInbox;
export const IndianRupee = IconCurrencyRupee;
export const Info = IconInfoCircle;
export const Keyboard = IconKeyboard;
export const KeyRound = IconKey;
export const Landmark = IconBuildingBank;
export const LandPlot = IconMap2;
export const Layers = IconLayersIntersect;
export const LayoutDashboard = IconLayoutDashboard;
export const LayoutGrid = IconLayoutGrid;
export const LayoutPanelTop = IconLayoutNavbar;
export const Leaf = IconLeaf;
export const Library = IconBooks;
export const LifeBuoy = IconLifebuoy;
export const Link2 = IconLink;
export const List = IconList;
export const ListChecks = IconListCheck;
export const Lock = IconLock;
export const LockKeyhole = IconLock;
export const LogOut = IconLogout;
export const Mail = IconMail;
export const MailCheck = IconMailCheck;
export const MailOpen = IconMailOpened;
export const Map = IconMap;
export const MapPin = IconMapPin;
export const MapPinned = IconMapPin;
export const MapPinOff = IconMapPinOff;
export const Maximize2 = IconMaximize;
export const Megaphone = IconSpeakerphone;
export const MessageCircle = IconMessageCircle;
export const MessageSquare = IconMessage;
export const Mic = IconMicrophone;
export const Minus = IconMinus;
export const Monitor = IconDeviceDesktop;
export const Moon = IconMoon;
export const MoreHorizontal = IconDots;
export const MoreHorizontalIcon = IconDots;
export const Move3d = IconArrowsMove;
export const MoveRight = IconArrowRight;
export const MoveVertical = IconArrowsVertical;
export const Navigation = IconNavigation;
export const Package = IconPackage;
export const PackageOpen = IconPackageExport;
export const PanelRight = IconLayoutSidebarRight;
export const Paperclip = IconPaperclip;
export const ParkingCircle = IconParking;
export const Pause = IconPlayerPause;
export const PawPrint = IconPaw;
export const Pencil = IconPencil;
export const PersonStanding = IconWalk;
export const Phone = IconPhone;
export const PhoneCall = IconPhone;
export const Pill = IconPill;
export const Pin = IconPin;
export const PinFilled = IconPinFilled;
export const PinOff = IconPinnedOff;
export const Plane = IconPlane;
export const Play = IconPlayerPlay;
export const Plus = IconPlus;
export const Receipt = IconReceipt;
export const RefreshCw = IconRefresh;
export const Repeat = IconRepeat;
export const Repeat2 = IconRepeatOnce;
export const Rocket = IconRocket;
export const RotateCcw = IconRotate2;
export const RotateCw = IconRotateClockwise;
export const Route = IconRoute;
export const Ruler = IconRuler;
export const Scale = IconScale;
export const Scaling = IconArrowsMaximize;
export const School = IconSchool;
export const Scissors = IconScissors;
export const Search = IconSearch;
export const Send = IconSend;
export const Server = IconServer;
export const Settings = IconSettings;
export const Share2 = IconShare;
export const Shield = IconShield;
export const ShieldAlert = IconShieldExclamation;
export const ShieldCheck = IconShieldCheck;
export const ShieldQuestion = IconShieldQuestion;
export const Shirt = IconShirt;
export const ShoppingBag = IconShoppingBag;
export const SlidersHorizontal = IconAdjustmentsHorizontal;
export const Smile = IconMoodSmile;
export const Sofa = IconSofa;
export const Sparkles = IconSparkles;
export const SquareParking = IconParking;
export const StickyNote = IconNote;
export const Store = IconBuildingStore;
export const Sun = IconSun;
export const Sunrise = IconSunrise;
export const Tag = IconTag;
export const Tags = IconTags;
export const ThumbsDown = IconThumbDown;
export const TimerOff = IconClockOff;
export const Train = IconTrain;
export const TrainFront = IconTrain;
export const Trash2 = IconTrash;
export const Trees = IconTrees;
export const TrendingDown = IconTrendingDown;
export const TrendingUp = IconTrendingUp;
export const TriangleAlert = IconAlertTriangle;
export const Truck = IconTruck;
export const Type = IconTypography;
export const Undo2 = IconArrowBackUp;
export const Upload = IconUpload;
export const User = IconUser;
export const UserMinus = IconUserMinus;
export const UserPlus = IconUserPlus;
export const UserRound = IconUserCircle;
export const UserRoundCheck = IconUserCheck;
export const UserRoundPlus = IconUserPlus;
export const UserRoundSearch = IconUserSearch;
export const UserRoundX = IconUserX;
export const Users = IconUsers;
export const UsersRound = IconUsersGroup;
export const Utensils = IconToolsKitchen2;
export const UtensilsCrossed = IconToolsKitchen;
export const Video = IconVideo;
export const View = IconView360;
export const Wallet = IconWallet;
export const Warehouse = IconBuildingWarehouse;
export const Waves = IconPool;
export const Wind = IconWind;
export const X = IconX;
export const XCircle = IconCircleX;
export const XIcon = IconX;
export const Zap = IconBolt;

/** Money glyphs by ISO 4217 code. Anything unlisted gets the generic sign. */
const CURRENCY_ICONS: Record<string, AppIcon> = {
    AED: IconCurrencyDirham,
    AUD: IconCurrencyDollarAustralian,
    BDT: IconCurrencyTaka,
    CAD: IconCurrencyDollarCanadian,
    CNY: IconCurrencyRenminbi,
    EUR: IconCurrencyEuro,
    GBP: IconCurrencyPound,
    INR: IconCurrencyRupee,
    JPY: IconCurrencyYen,
    NPR: IconCurrencyRupeeNepalese,
    QAR: IconCurrencyRiyal,
    SAR: IconCurrencyRiyal,
    SGD: IconCurrencyDollarSingapore,
    USD: IconCurrencyDollar,
};

/** The icon for a currency — use with `useMarketCurrency().code`. */
export function currencyIcon(code: string | null | undefined): AppIcon {
    return CURRENCY_ICONS[code?.toUpperCase() ?? ""] ?? IconCurrency;
}

// PWA install sheet. iOS has no install API, so the sheet shows Safari's own glyphs.
/** Safari's share glyph (square, arrow up): step 1 of Add to Home Screen on iOS. */
export const IosShareIcon = IconShare2;
/** "Add to Home Screen" menu item glyph. */
export const AddToHomeScreenIcon = IconSquarePlus;
/** Browser overflow menu (Android Chrome ⋮). */
export const BrowserMenuIcon = IconDotsVertical;
export const DeviceMobileIcon = IconDeviceMobile;
export const NoConnectionIcon = IconWifiOff;

// Browser window mock-up on the landing page (Safari-style toolbar).
/** Sidebar toggle in a browser toolbar. */
export const BrowserSidebarIcon = IconLayoutSidebar;
/** Downloads button in a browser toolbar. */
export const BrowserDownloadsIcon = IconCircleArrowDown;

/** Opens a navigation menu (three lines). */
export const MenuIcon = IconMenu2;
