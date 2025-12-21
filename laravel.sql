-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 21, 2025 at 03:16 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `laravel`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `created_at`, `updated_at`) VALUES
(1, 'Refill', '2025-12-17 00:16:25', '2025-12-17 00:16:25'),
(2, 'Item', '2025-12-17 00:16:25', '2025-12-17 00:16:25');

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `name`, `created_at`, `updated_at`) VALUES
(1, 'Cecilion', '2025-12-17 04:21:25', '2025-12-17 04:21:25'),
(2, 'Carmilla', '2025-12-17 04:27:50', '2025-12-17 04:27:50'),
(3, 'Aamon', '2025-12-17 06:35:38', '2025-12-17 06:35:38'),
(4, 'Cici', '2025-12-17 06:36:16', '2025-12-17 06:36:16'),
(5, 'Selena', '2025-12-17 06:36:38', '2025-12-17 06:36:38'),
(6, 'Baxia', '2025-12-17 06:46:59', '2025-12-17 06:46:59'),
(7, 'Wanwan', '2025-12-17 06:47:46', '2025-12-17 06:47:46'),
(8, 'Nana', '2025-12-17 10:48:38', '2025-12-17 10:48:38'),
(9, 'Balmond', '2025-12-17 23:46:12', '2025-12-17 23:46:12'),
(10, 'Luo Yi', '2025-12-18 04:44:03', '2025-12-18 04:44:03'),
(11, 'Sal', '2025-12-18 12:01:09', '2025-12-18 12:01:09'),
(12, 'Val', '2025-12-18 21:52:25', '2025-12-18 21:52:25'),
(13, 'Alice', '2025-12-19 00:25:51', '2025-12-19 00:25:51'),
(14, 'Walk-in', '2025-12-19 01:48:00', '2025-12-19 01:48:00'),
(15, 'wawab', '2025-12-19 02:46:38', '2025-12-19 02:46:38'),
(16, 'Lapu-Lapu', '2025-12-19 06:57:55', '2025-12-19 06:57:55'),
(17, 'Abao', '2025-12-19 14:59:01', '2025-12-19 14:59:01'),
(20, 'Ixia', '2025-12-20 01:52:01', '2025-12-20 01:52:01'),
(21, 'Diggie', '2025-12-20 04:00:26', '2025-12-20 04:00:26'),
(22, 'Fanny', '2025-12-20 08:11:39', '2025-12-20 08:11:39'),
(23, 'Obsidia', '2025-12-20 08:42:21', '2025-12-20 08:42:21'),
(24, 'Lunox', '2025-12-20 08:49:39', '2025-12-20 08:49:39'),
(25, 'Kadita', '2025-12-20 09:12:47', '2025-12-20 09:12:47'),
(26, 'Miya', '2025-12-20 09:26:07', '2025-12-20 09:26:07'),
(27, 'Saber', '2025-12-20 09:35:10', '2025-12-20 09:35:10'),
(28, 'Tigreal', '2025-12-20 09:50:01', '2025-12-20 09:50:01'),
(29, 'Alucard', '2025-12-20 10:01:35', '2025-12-20 10:01:35'),
(30, 'Akai', '2025-12-20 10:09:09', '2025-12-20 10:09:09'),
(31, 'Franco', '2025-12-20 10:10:11', '2025-12-20 10:10:11'),
(32, 'Bane', '2025-12-20 10:17:54', '2025-12-20 10:17:54'),
(33, 'Bruno', '2025-12-20 10:43:38', '2025-12-20 10:43:38'),
(34, 'Clint', '2025-12-20 11:00:45', '2025-12-20 11:00:45'),
(35, 'Rafaela', '2025-12-20 11:07:43', '2025-12-20 11:07:43'),
(36, 'Eudora', '2025-12-20 11:24:08', '2025-12-20 11:24:08'),
(37, 'Cemilia', '2025-12-20 12:13:41', '2025-12-20 12:13:41');

-- --------------------------------------------------------

--
-- Table structure for table `deliveries`
--

CREATE TABLE `deliveries` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `sale_id` bigint(20) UNSIGNED NOT NULL,
  `address` varchar(255) NOT NULL,
  `delivery_date_time` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `expenses`
--

CREATE TABLE `expenses` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `description` text NOT NULL,
  `amount` double NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `expenses`
--

INSERT INTO `expenses` (`id`, `user_id`, `description`, `amount`, `isActive`, `created_at`) VALUES
(3, 1, 'Water Bills', 1000, 1, '2025-12-17 23:47:08');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2014_10_12_000000_create_users_table', 1),
(2, '2014_10_12_100000_create_password_reset_tokens_table', 1),
(3, '2019_08_19_000000_create_failed_jobs_table', 1),
(4, '2019_12_14_000001_create_personal_access_tokens_table', 1),
(5, '2025_04_04_163128_create_categories_table', 1),
(6, '2025_04_12_151510_create_customers_table', 1),
(7, '2025_04_15_103455_create_products_table', 1),
(8, '2025_04_15_103856_create_sales_table', 1),
(9, '2025_04_15_104223_create_sale_products_table', 1),
(10, '2025_04_15_104323_create_expenses_table', 1),
(11, '2025_06_04_184033_create_stock_settings_table', 1),
(12, '2025_12_09_195806_create_deliveries_table', 1),
(13, '2025_12_19_223625_add_delivery_details_to_sales_table', 2),
(14, '2025_12_20_095110_add_delivery_columns_to_sales_table', 3),
(15, '2025_12_20_120358_create_jobs_table', 4),
(16, '2025_12_20_120420_create_notifications_table', 4);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` char(36) NOT NULL,
  `type` varchar(255) NOT NULL,
  `notifiable_type` varchar(255) NOT NULL,
  `notifiable_id` bigint(20) UNSIGNED NOT NULL,
  `data` text NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `type`, `notifiable_type`, `notifiable_id`, `data`, `read_at`, `created_at`, `updated_at`) VALUES
('09d2fc86-b94a-45cb-82fb-b199c54f1f32', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":21,\"courier_name\":\"Francis Go\",\"customer_name\":\"Ixia\",\"amount\":\"900.00\",\"message\":\"Order #21 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:04:31.749939Z\"}', NULL, '2025-12-20 09:04:31', '2025-12-20 09:04:31'),
('289607ef-0b9b-44e5-8a95-96080d2dc859', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":25,\"courier_name\":\"Unassigned\",\"customer_name\":\"Lunox\",\"amount\":\"75.00\",\"message\":\"Order #25 delivered by Unassigned\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T08:50:00.707189Z\"}', NULL, '2025-12-20 08:50:00', '2025-12-20 08:50:00'),
('3b1daac9-d1b9-4d06-947f-9f3aa51ed1fd', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":27,\"courier_name\":\"Francis Go\",\"customer_name\":\"Miya\",\"amount\":\"100.00\",\"message\":\"Order #27 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:29:08.597118Z\"}', NULL, '2025-12-20 09:29:08', '2025-12-20 09:29:08'),
('3dfa139b-1d85-4bbb-be50-23ffd8d35376', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":26,\"courier_name\":\"Unassigned\",\"customer_name\":\"Kadita\",\"amount\":\"50.00\",\"message\":\"Order #26 delivered by Unassigned\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:13:02.427777Z\"}', NULL, '2025-12-20 09:13:02', '2025-12-20 09:13:02'),
('409418cf-ff42-4395-a373-bf07acde53bf', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":31,\"courier_name\":\"Francis Go\",\"customer_name\":\"Alucard\",\"amount\":\"900.00\",\"message\":\"Order #31 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T10:03:45.024242Z\"}', NULL, '2025-12-20 10:03:45', '2025-12-20 10:03:45'),
('43d0af03-0bd1-42d4-938b-082bf446a328', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":25,\"courier_name\":\"Francis Go\",\"customer_name\":\"Lunox\",\"amount\":\"75.00\",\"message\":\"Order #25 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:04:29.073969Z\"}', NULL, '2025-12-20 09:04:29', '2025-12-20 09:04:29'),
('46659bf3-df56-4da1-aa43-2a41a2f7a001', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":25,\"courier_name\":\"Francis Go\",\"customer_name\":\"Lunox\",\"amount\":\"75.00\",\"message\":\"Order #25 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T08:52:25.494347Z\"}', NULL, '2025-12-20 08:52:25', '2025-12-20 08:52:25'),
('5a80fb4b-b9e3-4c85-a3fd-66ee0b723df0', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":21,\"courier_name\":\"Francis Go\",\"customer_name\":\"Ixia\",\"amount\":\"900.00\",\"message\":\"Order #21 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T08:46:50.786865Z\"}', NULL, '2025-12-20 08:46:50', '2025-12-20 08:46:50'),
('5dcdcc72-51d3-49a6-9c59-6a70053b5efd', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":23,\"courier_name\":\"Unassigned\",\"customer_name\":\"Fanny\",\"amount\":\"1500.00\",\"message\":\"Order #23 delivered by Unassigned\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T08:27:30.146320Z\"}', NULL, '2025-12-20 08:27:30', '2025-12-20 08:27:30'),
('650b8126-ca2c-4f8c-985b-2c4157889041', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":25,\"courier_name\":\"Francis Go\",\"customer_name\":\"Lunox\",\"amount\":\"75.00\",\"message\":\"Order #25 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T08:52:20.649093Z\"}', NULL, '2025-12-20 08:52:20', '2025-12-20 08:52:20'),
('6914eac4-9d55-4738-820a-ee8593f70aa3', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":29,\"courier_name\":\"Unassigned\",\"customer_name\":\"Alice\",\"amount\":\"20.00\",\"message\":\"Order #29 delivered by Unassigned\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:44:32.791567Z\"}', NULL, '2025-12-20 09:44:32', '2025-12-20 09:44:32'),
('76e7e77b-cb58-4c9b-a833-c6f5b229bb67', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":21,\"courier_name\":\"Francis Go\",\"customer_name\":\"Ixia\",\"amount\":\"900.00\",\"message\":\"Order #21 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T08:44:24.962320Z\"}', NULL, '2025-12-20 08:44:24', '2025-12-20 08:44:24'),
('7aa9a302-db54-4f10-b66e-c0fe098c3c66', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":26,\"courier_name\":\"Francis Go\",\"customer_name\":\"Kadita\",\"amount\":\"50.00\",\"message\":\"Order #26 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:13:29.348934Z\"}', NULL, '2025-12-20 09:13:29', '2025-12-20 09:13:29'),
('7ddf4677-6440-424c-82c0-081699e21401', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":24,\"courier_name\":\"Unassigned\",\"customer_name\":\"Obsidia\",\"amount\":\"40.00\",\"message\":\"Order #24 delivered by Unassigned\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T08:42:42.567867Z\"}', NULL, '2025-12-20 08:42:42', '2025-12-20 08:42:42'),
('9a54e92f-10fa-42df-8149-583aed3273a7', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":25,\"courier_name\":\"Francis Go\",\"customer_name\":\"Lunox\",\"amount\":\"75.00\",\"message\":\"Order #25 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:04:54.512537Z\"}', NULL, '2025-12-20 09:04:54', '2025-12-20 09:04:54'),
('9ba70f7e-b3a9-4fcd-90f2-dfce01be596d', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":28,\"courier_name\":\"Unassigned\",\"customer_name\":\"Saber\",\"amount\":\"40.00\",\"message\":\"Order #28 delivered by Unassigned\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:35:30.098022Z\"}', NULL, '2025-12-20 09:35:30', '2025-12-20 09:35:30'),
('a6b9f92c-a52b-4eb1-bea9-924c83cdadf2', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":29,\"courier_name\":\"Francis Go\",\"customer_name\":\"Alice\",\"amount\":\"20.00\",\"message\":\"Order #29 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:49:07.947536Z\"}', NULL, '2025-12-20 09:49:07', '2025-12-20 09:49:07'),
('aaa94fda-2233-43f0-bc96-95464548bfd4', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":30,\"courier_name\":\"Unassigned\",\"customer_name\":\"Tigreal\",\"amount\":\"320.00\",\"message\":\"Order #30 delivered by Unassigned\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:50:15.529738Z\"}', NULL, '2025-12-20 09:50:15', '2025-12-20 09:50:15'),
('ada62f08-24ee-47a9-9628-e7c4713ca468', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":30,\"courier_name\":\"Francis Go\",\"customer_name\":\"Tigreal\",\"amount\":\"320.00\",\"message\":\"Order #30 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T10:01:01.350910Z\"}', NULL, '2025-12-20 10:01:01', '2025-12-20 10:01:01'),
('c7956f63-1314-4952-99d5-0f18f5d40c39', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":29,\"courier_name\":\"Francis Go\",\"customer_name\":\"Alice\",\"amount\":\"20.00\",\"message\":\"Order #29 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:48:58.796735Z\"}', NULL, '2025-12-20 09:48:58', '2025-12-20 09:48:58'),
('d3cbba18-0078-476e-8226-6fc4ed11ff63', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":31,\"courier_name\":\"Unassigned\",\"customer_name\":\"Alucard\",\"amount\":\"900.00\",\"message\":\"Order #31 delivered by Unassigned\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T10:02:38.243813Z\"}', NULL, '2025-12-20 10:02:38', '2025-12-20 10:02:38'),
('ddcd77f8-2821-4690-8006-4895176099f9', 'App\\Notifications\\OrderDelivered', 'App\\Models\\User', 1, '{\"sale_id\":27,\"courier_name\":\"Francis Go\",\"customer_name\":\"Miya\",\"amount\":\"100.00\",\"message\":\"Order #27 delivered by Francis Go\",\"type\":\"delivery_completed\",\"time\":\"2025-12-20T09:26:30.643382Z\"}', NULL, '2025-12-20 09:26:30', '2025-12-20 09:26:30');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(1, 'App\\Models\\User', 2, 'web', '8e9ad0a2f4f0f367b1a9583825472c3dbcbe1a8e5cb8394b420e4f627a063ac6', '[\"staff\"]', '2025-12-17 23:45:08', NULL, '2025-12-17 23:45:06', '2025-12-17 23:45:08'),
(2, 'App\\Models\\User', 1, 'web', '64cb779ab2a9b02e43f8d4de4930fda6f575e13abb35ffdec6d3820ec8f63669', '[\"admin\",\"staff\"]', '2025-12-18 00:39:08', NULL, '2025-12-17 23:45:11', '2025-12-18 00:39:08'),
(3, 'App\\Models\\User', 2, 'web', 'd9c8ce5644ecc72b1a90c6db44a3b7d8a9413ab671acd23171c455394b745ce6', '[\"staff\"]', '2025-12-18 01:31:27', NULL, '2025-12-18 00:39:11', '2025-12-18 01:31:27'),
(4, 'App\\Models\\User', 1, 'web', '54ae44c63c4870466a2bda752f0e7da48b175af70c74ca0075f166f13816754d', '[\"admin\",\"staff\"]', '2025-12-18 02:12:20', NULL, '2025-12-18 01:31:30', '2025-12-18 02:12:20'),
(5, 'App\\Models\\User', 2, 'web', '1ea4ef60c79a62f77cbbd346a9a87a143e0eb6745434aebc6d69a1b7215f8bf7', '[\"staff\"]', '2025-12-18 03:23:20', NULL, '2025-12-18 02:12:24', '2025-12-18 03:23:20'),
(6, 'App\\Models\\User', 1, 'web', '091e3fa26ccf2ddd42c884018282ab95b271f7e2776d936d24333ac9cb387485', '[\"admin\",\"staff\"]', '2025-12-18 04:43:15', NULL, '2025-12-18 04:17:22', '2025-12-18 04:43:15'),
(7, 'App\\Models\\User', 2, 'web', 'ea81376056f89a75c05d857a618769e72c76aad1ba8cb539f472c98ed5121316', '[\"staff\"]', '2025-12-18 04:47:58', NULL, '2025-12-18 04:43:23', '2025-12-18 04:47:58'),
(8, 'App\\Models\\User', 1, 'web', 'ae93827a448f0cb13956c2708edcc870b0c3dbc69f9ab97ff3a1c53310d623a1', '[\"admin\",\"staff\"]', '2025-12-18 05:18:20', NULL, '2025-12-18 04:48:06', '2025-12-18 05:18:20'),
(9, 'App\\Models\\User', 2, 'web', '165825eb0695ea31c131cf6efb6a43d083bb1ebfba304f220766c683a83c6e9f', '[\"staff\"]', '2025-12-18 05:19:00', NULL, '2025-12-18 05:18:20', '2025-12-18 05:19:00'),
(10, 'App\\Models\\User', 1, 'web', '90047e463ed1e921085027a87aae728c821ef0fd88351f9401efdb75d7ff4dcc', '[\"admin\",\"staff\"]', '2025-12-18 05:21:10', NULL, '2025-12-18 05:19:04', '2025-12-18 05:21:10'),
(11, 'App\\Models\\User', 2, 'web', 'a5ff50a7971bfb37251fab714c4841eeb8fb40a065eb9b5bbe0550ec9e99e8fb', '[\"staff\"]', '2025-12-18 11:06:43', NULL, '2025-12-18 05:21:13', '2025-12-18 11:06:43'),
(12, 'App\\Models\\User', 1, 'web', 'd9c339073f9f5722031165c8c4933fd7825ff853262a1f8f01436439ad8d1c27', '[\"admin\",\"staff\"]', '2025-12-18 11:13:45', NULL, '2025-12-18 11:06:47', '2025-12-18 11:13:45'),
(13, 'App\\Models\\User', 2, 'web', '717e50035ba5b954f86f64504e9ea81cb5823dff8796be544462264329e30a97', '[\"staff\"]', '2025-12-18 11:48:55', NULL, '2025-12-18 11:13:48', '2025-12-18 11:48:55'),
(14, 'App\\Models\\User', 1, 'web', 'abc43bd000e72374d6f8af34dbd6db68bd70362a47afe192775a3fd66de50d3c', '[\"admin\",\"staff\"]', '2025-12-18 11:49:28', NULL, '2025-12-18 11:48:58', '2025-12-18 11:49:28'),
(17, 'App\\Models\\User', 2, 'web', 'd8dd583bbdb00a20c57818ee62a78a65a9f59288dba6bc8d6e940cf0f50b6f4c', '[\"staff\"]', '2025-12-18 12:00:20', NULL, '2025-12-18 11:51:28', '2025-12-18 12:00:20'),
(18, 'App\\Models\\User', 1, 'web', '3de72359195d67a6ac4d0cb0e7c742b263effa0544c68ef3bde7f8bc4353d472', '[\"admin\",\"staff\"]', '2025-12-19 01:47:21', NULL, '2025-12-18 12:00:23', '2025-12-19 01:47:21'),
(19, 'App\\Models\\User', 2, 'web', '1e485a1807e1b7d77fe1ba48f12390d7a41036f80684f8bc7f90447cf7d57e7d', '[\"staff\"]', '2025-12-19 01:47:37', NULL, '2025-12-19 01:47:25', '2025-12-19 01:47:37'),
(20, 'App\\Models\\User', 1, 'web', '42e32642093dfb416c21ee103c8f8c5565871ee62ad8f1a25b4418355cfc40e8', '[\"admin\",\"staff\"]', '2025-12-19 01:48:08', NULL, '2025-12-19 01:47:42', '2025-12-19 01:48:08'),
(21, 'App\\Models\\User', 2, 'web', '074f3782976845638873a0809e5075ecc809506a8a089243d8b76db60e150788', '[\"staff\"]', '2025-12-19 02:44:06', NULL, '2025-12-19 01:48:10', '2025-12-19 02:44:06'),
(22, 'App\\Models\\User', 1, 'web', 'e027fb83c045c600f0b773274f179adfc10813c5c12a59e6ba970e510c1bf47c', '[\"admin\",\"staff\"]', '2025-12-19 02:46:49', NULL, '2025-12-19 02:44:13', '2025-12-19 02:46:49'),
(23, 'App\\Models\\User', 2, 'web', '02f06401319e7dc1076499f266d4372c68e6b3ddc0c7ce0ed0288b32e196c9e5', '[\"staff\"]', '2025-12-19 03:20:57', NULL, '2025-12-19 02:46:52', '2025-12-19 03:20:57'),
(24, 'App\\Models\\User', 1, 'web', 'aa6e57ad70cf9fa83b6feb7c15b606326bcd8b2eeac947656f6aa07a03851eee', '[\"admin\",\"staff\"]', '2025-12-19 03:21:15', NULL, '2025-12-19 03:21:03', '2025-12-19 03:21:15'),
(25, 'App\\Models\\User', 2, 'web', '51421d1720978c2c3d0897800b75d1ede5a534690450bbc0b2bf1aa5a8fd8ca1', '[\"staff\"]', '2025-12-19 03:32:07', NULL, '2025-12-19 03:21:17', '2025-12-19 03:32:07'),
(26, 'App\\Models\\User', 1, 'web', '33b7c76e7201dba0087d270c805eb4870e75535ee30959aebe377669b2d04504', '[\"admin\",\"staff\"]', '2025-12-19 03:32:28', NULL, '2025-12-19 03:32:11', '2025-12-19 03:32:28'),
(27, 'App\\Models\\User', 2, 'web', '47d5c3a6cb85ddb950d9b393729bcc615e4ebe6c158734aadb436e1d549e32d8', '[\"staff\"]', '2025-12-19 03:36:54', NULL, '2025-12-19 03:32:31', '2025-12-19 03:36:54'),
(28, 'App\\Models\\User', 1, 'web', 'eda56eac3366b702be214933de03bf4fa1ccd595be4e360c290a0d1bd2820d4e', '[\"admin\",\"staff\"]', '2025-12-19 03:37:05', NULL, '2025-12-19 03:37:01', '2025-12-19 03:37:05'),
(29, 'App\\Models\\User', 2, 'web', '863dd2a9d27044045ba87323e6ac9ec0f50182dc79f05496a1d2ce6b4e3402df', '[\"staff\"]', '2025-12-19 04:44:11', NULL, '2025-12-19 03:37:08', '2025-12-19 04:44:11'),
(30, 'App\\Models\\User', 1, 'web', 'a0cff0cf1d68187158d91c7af96ee5db49199999df465768cc9bcf4b3a01994b', '[\"admin\",\"staff\"]', '2025-12-19 04:44:48', NULL, '2025-12-19 04:44:15', '2025-12-19 04:44:48'),
(31, 'App\\Models\\User', 2, 'web', '73e88a77429403cfc66163629db43f180b44eb914fc5355d1f04f63d58b4f2d5', '[\"staff\"]', '2025-12-19 04:45:04', NULL, '2025-12-19 04:44:51', '2025-12-19 04:45:04'),
(32, 'App\\Models\\User', 1, 'web', '2740d88eceb3f73ed599684970fd6e4ba791a47a8cadf3c395f1e09c8d894303', '[\"admin\",\"staff\"]', '2025-12-19 04:59:13', NULL, '2025-12-19 04:45:08', '2025-12-19 04:59:13'),
(33, 'App\\Models\\User', 2, 'web', 'b0589d34d9daaf2f95116d4180d3319a45682d2d4ae42ed818a26534e15a0731', '[\"staff\"]', '2025-12-19 05:23:24', NULL, '2025-12-19 04:59:15', '2025-12-19 05:23:24'),
(34, 'App\\Models\\User', 1, 'web', '63f8e27557b735d6a9217dc89ae875a04befabf8a0b349355b57efebb302fd91', '[\"admin\",\"staff\"]', '2025-12-19 06:53:14', NULL, '2025-12-19 05:23:32', '2025-12-19 06:53:14'),
(35, 'App\\Models\\User', 2, 'web', 'f27eade9efd1cf4b8a74e747b7c1c69020d154bc3a92ddf1b9451d817015263f', '[\"staff\"]', '2025-12-19 06:58:12', NULL, '2025-12-19 06:53:16', '2025-12-19 06:58:12'),
(36, 'App\\Models\\User', 1, 'web', '249eb60b69704c27d8decdb4ad88dc52760697a7da0a6371b15cf11857dd1be4', '[\"admin\",\"staff\"]', '2025-12-19 07:18:36', NULL, '2025-12-19 06:58:16', '2025-12-19 07:18:36'),
(37, 'App\\Models\\User', 2, 'web', 'cb08509d73f2f3d2c77b43e0d6cad9dd95753a03f93ca40ac97a303a95cde595', '[\"staff\"]', '2025-12-19 07:38:52', NULL, '2025-12-19 07:18:38', '2025-12-19 07:38:52'),
(38, 'App\\Models\\User', 2, 'web', '31284db4e37cf283936acaaae26a527e516b3a92f41f99ba13c297d47482854c', '[\"staff\"]', '2025-12-19 14:18:30', NULL, '2025-12-19 07:38:55', '2025-12-19 14:18:30'),
(39, 'App\\Models\\User', 1, 'web', 'b9953e1c97bd88077e5768e8336a5635d9fbf2551df7194a474886f433cad8b7', '[\"admin\",\"staff\"]', '2025-12-19 14:40:07', NULL, '2025-12-19 14:18:35', '2025-12-19 14:40:07'),
(40, 'App\\Models\\User', 2, 'web', 'a84c3293b1c36d7a205444f24dfb9b85d0c4444995bff41e3029499272084e02', '[\"staff\"]', '2025-12-19 14:40:11', NULL, '2025-12-19 14:40:08', '2025-12-19 14:40:11'),
(41, 'App\\Models\\User', 1, 'web', '8bf40300b8e0affe0984054a29cc00cb2e917c0d85b0d648165fd8bd7231cb17', '[\"admin\",\"staff\"]', '2025-12-19 14:50:21', NULL, '2025-12-19 14:40:14', '2025-12-19 14:50:21'),
(42, 'App\\Models\\User', 2, 'web', '5a63ec5333529bb3564d782cc37e32fd078be5c35c4b1ae8b69bac1f475d097c', '[\"staff\"]', '2025-12-19 14:51:13', NULL, '2025-12-19 14:50:23', '2025-12-19 14:51:13'),
(43, 'App\\Models\\User', 1, 'web', '86d8272001ded54092d0a056ec22c1e2332d4497e32895ae1f9d7c36a488389c', '[\"admin\",\"staff\"]', '2025-12-19 14:59:07', NULL, '2025-12-19 14:51:18', '2025-12-19 14:59:07'),
(44, 'App\\Models\\User', 2, 'web', '304a8f3019a686b018a6a20b6fb4cd58288b44a53a201cbfbe0db6454a281178', '[\"staff\"]', '2025-12-19 15:18:25', NULL, '2025-12-19 14:59:09', '2025-12-19 15:18:25'),
(45, 'App\\Models\\User', 1, 'web', 'e63385d6b3d9a2477a33cedf15f97344122e9ad82474266d98a9bbcc95101fcb', '[\"admin\",\"staff\"]', '2025-12-19 15:30:39', NULL, '2025-12-19 15:18:28', '2025-12-19 15:30:39'),
(46, 'App\\Models\\User', 2, 'web', 'ebd7fe5993a41cfe7680f89493259193a754a57ff03ab1911f3b63382733f010', '[\"staff\"]', '2025-12-19 15:46:46', NULL, '2025-12-19 15:30:41', '2025-12-19 15:46:46'),
(47, 'App\\Models\\User', 1, 'web', 'ee5eab5a72d631912d5e5821ee52268c5eb499683781cd9f96458e12b52e755c', '[\"admin\",\"staff\"]', '2025-12-19 15:52:00', NULL, '2025-12-19 15:46:49', '2025-12-19 15:52:00'),
(50, 'App\\Models\\User', 2, 'web', '3517e37afc6f3e12c39c1efe68aec688c5741316a12cbe8405a59d3e7d876bcd', '[\"staff\"]', '2025-12-19 15:54:19', NULL, '2025-12-19 15:54:05', '2025-12-19 15:54:19'),
(53, 'App\\Models\\User', 2, 'web', 'a5833dcff3a8a16faf585e20edf7cb297bdfeb02f72dcd38a0899525c7c2bb8a', '[\"staff\"]', '2025-12-19 16:37:33', NULL, '2025-12-19 16:37:31', '2025-12-19 16:37:33'),
(54, 'App\\Models\\User', 1, 'web', '29a122bf0f52ced1ee91a768687e4e106fa5ce4197a9cbedaec10ed5bda707f5', '[\"admin\",\"staff\"]', '2025-12-19 16:38:05', NULL, '2025-12-19 16:37:36', '2025-12-19 16:38:05'),
(55, 'App\\Models\\User', 2, 'web', '77fb5db53438314e7e69880a2755d1147c34124a31f0a43a07b0731031cf3f0f', '[\"staff\"]', '2025-12-19 17:12:21', NULL, '2025-12-19 16:38:07', '2025-12-19 17:12:21'),
(56, 'App\\Models\\User', 1, 'web', 'd747982ec43d6c418d76e88582b9cdd663fd1f58167b55be24e6811d75673a3a', '[\"admin\",\"staff\"]', '2025-12-19 17:13:52', NULL, '2025-12-19 17:12:24', '2025-12-19 17:13:52'),
(57, 'App\\Models\\User', 2, 'web', 'bc079c07b7270c9c4b57473fcc94a8199e15c0aaeda204fc4fc59171e0ddab57', '[\"staff\"]', '2025-12-19 17:27:31', NULL, '2025-12-19 17:13:56', '2025-12-19 17:27:31'),
(58, 'App\\Models\\User', 1, 'web', '964c2f8090752b44622eaf6d19f8c5e39ce6f92f94273898171a214e8c7a32ec', '[\"admin\",\"staff\"]', '2025-12-19 17:29:14', NULL, '2025-12-19 17:27:34', '2025-12-19 17:29:14'),
(59, 'App\\Models\\User', 2, 'web', 'c998d9bffb650269101f3b94b685277aa30be339655d24598414ad172b445213', '[\"staff\"]', '2025-12-20 01:09:57', NULL, '2025-12-19 17:29:16', '2025-12-20 01:09:57'),
(60, 'App\\Models\\User', 1, 'web', '3f74a1b445123eb0fd6575a82d9f2fb1df832813d0c41d7e6e66d48c03c4dacf', '[\"admin\",\"staff\"]', '2025-12-20 01:10:34', NULL, '2025-12-20 01:10:00', '2025-12-20 01:10:34'),
(61, 'App\\Models\\User', 2, 'web', '39db92640d63757a9eb6e70a1c4e869b744fd39db0f459e1835ed790907a4e54', '[\"staff\"]', '2025-12-20 01:38:49', NULL, '2025-12-20 01:10:37', '2025-12-20 01:38:49'),
(62, 'App\\Models\\User', 1, 'web', '9e5c65d86bfab946f53bec155376e74b51305dd3ef2990f948244e968973f5a7', '[\"admin\",\"staff\"]', '2025-12-20 01:52:20', NULL, '2025-12-20 01:38:47', '2025-12-20 01:52:20'),
(63, 'App\\Models\\User', 2, 'web', '98c7ff2bfdaf7079751fb3714622423a91e595d52050e0626ad6b67f3a576dab', '[\"staff\"]', '2025-12-20 02:36:50', NULL, '2025-12-20 01:52:22', '2025-12-20 02:36:50'),
(64, 'App\\Models\\User', 2, 'web', '2e11c7f7193bff3cd5493fa8720c69a0d25fa4ed01801534c5a8e64a0918568e', '[\"staff\"]', '2025-12-20 02:58:17', NULL, '2025-12-20 02:36:54', '2025-12-20 02:58:17'),
(65, 'App\\Models\\User', 1, 'web', 'a29236f4a63897edcc04e8c17499f721b85c7f199d6e8faf2f2b00d4dd61d398', '[\"admin\",\"staff\"]', '2025-12-20 03:59:33', NULL, '2025-12-20 02:58:21', '2025-12-20 03:59:33'),
(66, 'App\\Models\\User', 2, 'web', 'd833e199adb847a2a5c75a5f09e87ce8a35e4589895cc988735d7323bd76ec6c', '[\"staff\"]', '2025-12-20 04:00:52', NULL, '2025-12-20 03:59:36', '2025-12-20 04:00:52'),
(67, 'App\\Models\\User', 2, 'web', 'bdba5d0e929ec3cfc1caa60db27df137293326792b1e699ca75d5106e3fbc9f7', '[\"staff\"]', '2025-12-20 08:10:21', NULL, '2025-12-20 08:08:24', '2025-12-20 08:10:21'),
(68, 'App\\Models\\User', 1, 'web', 'ac45f033820de5cf7125ca38f9de6e1dd25d8574910890391866b86755bf028c', '[\"admin\",\"staff\"]', '2025-12-20 08:11:45', NULL, '2025-12-20 08:10:27', '2025-12-20 08:11:45'),
(69, 'App\\Models\\User', 2, 'web', '6bd44f942ac4a6a0fec3354093a4e085f2db85fd72947d199a263eeaa52fc0eb', '[\"staff\"]', '2025-12-20 08:26:50', NULL, '2025-12-20 08:11:47', '2025-12-20 08:26:50'),
(70, 'App\\Models\\User', 1, 'web', '776556a7380329ad011e57f19855469b78f5b7e724b494cf8969af98b06ef802', '[\"admin\",\"staff\"]', '2025-12-20 08:27:48', NULL, '2025-12-20 08:26:54', '2025-12-20 08:27:48'),
(71, 'App\\Models\\User', 1, 'web', '52e70742e4daa17b7b2dab0aad46a8362f99a5e45a959b8933531810d1eafd33', '[\"admin\",\"staff\"]', '2025-12-20 08:42:26', NULL, '2025-12-20 08:27:52', '2025-12-20 08:42:26'),
(72, 'App\\Models\\User', 2, 'web', 'b60435de7e1242c047086d556ac2816a8403babfad68128393781d3d642cbe39', '[\"staff\"]', '2025-12-20 08:42:58', NULL, '2025-12-20 08:42:28', '2025-12-20 08:42:58'),
(74, 'App\\Models\\User', 1, 'web', '75070ba0e09e49d851d402c3a677ed262e8ddd80356f6f3785f0b4f188b68f0c', '[\"admin\",\"staff\"]', '2025-12-20 08:46:25', NULL, '2025-12-20 08:45:01', '2025-12-20 08:46:25'),
(77, 'App\\Models\\User', 2, 'web', 'd98e2738144ebc9bca0a3c705537b814c7c25fb0f29053bcf01143697a93b357', '[\"staff\"]', '2025-12-20 08:50:01', NULL, '2025-12-20 08:49:51', '2025-12-20 08:50:01'),
(78, 'App\\Models\\User', 1, 'web', '258c863e5c64ccd100c457d9fda1d94e6b4df59304379876c5fc7d1262c4a720', '[\"admin\",\"staff\"]', '2025-12-20 09:04:18', NULL, '2025-12-20 08:50:07', '2025-12-20 09:04:18'),
(79, 'App\\Models\\User', 2, 'web', 'cec62947efbb66eb6be6f465ebbe17f6dac7fe90154a07f4f01346a30b60202b', '[\"staff\"]', '2025-12-20 09:04:34', NULL, '2025-12-20 09:04:21', '2025-12-20 09:04:34'),
(80, 'App\\Models\\User', 1, 'web', '8f4bab8108ef18b83c43223d65975137d9a5db8aee8e27cc1be145968f68c36f', '[\"admin\",\"staff\"]', '2025-12-20 09:12:52', NULL, '2025-12-20 09:04:37', '2025-12-20 09:12:52'),
(81, 'App\\Models\\User', 2, 'web', '693e9cbe40a8663666583e7d8479d019f5ef1aaec5dd834bf0033c7fef7109e6', '[\"staff\"]', '2025-12-20 09:13:11', NULL, '2025-12-20 09:12:53', '2025-12-20 09:13:11'),
(83, 'App\\Models\\User', 1, 'web', 'cc04f834e09f66d3328f0d0a8a97662f54cb906df2542fe01a57a5ab689d359c', '[\"admin\",\"staff\"]', '2025-12-20 09:25:27', NULL, '2025-12-20 09:13:49', '2025-12-20 09:25:27'),
(84, 'App\\Models\\User', 2, 'web', '2de59235f2fe2790c39cb3a91908e9b60fe7a811e050f1a58d8e45369956a29c', '[\"staff\"]', '2025-12-20 09:26:31', NULL, '2025-12-20 09:25:28', '2025-12-20 09:26:31'),
(85, 'App\\Models\\User', 1, 'web', '7df8616a41ca527f23999b47df6417d053d45f07933e97eaf1f9781993b0c1a2', '[\"admin\",\"staff\"]', '2025-12-20 09:28:42', NULL, '2025-12-20 09:26:36', '2025-12-20 09:28:42'),
(86, 'App\\Models\\User', 2, 'web', 'f859ef1f217068b9889142f3e582a04fb5859c11f871f6b81fbc7701e1a982eb', '[\"staff\"]', '2025-12-20 09:29:13', NULL, '2025-12-20 09:28:47', '2025-12-20 09:29:13'),
(87, 'App\\Models\\User', 1, 'web', '6768c3d92b072b3142bde23bb34a5a63a5f34563ca5e9d4e8b94279e0c6539f8', '[\"admin\",\"staff\"]', '2025-12-20 09:35:16', NULL, '2025-12-20 09:29:16', '2025-12-20 09:35:16'),
(88, 'App\\Models\\User', 2, 'web', '3562ffea84a668ef8efc5b6976d5cb0733a3accfd430970108625679253eb52a', '[\"staff\"]', '2025-12-20 09:35:35', NULL, '2025-12-20 09:35:19', '2025-12-20 09:35:35'),
(89, 'App\\Models\\User', 1, 'web', 'f7481fed4b6085372e05baa66881cd23da9b3edc823ed650d844725d905502a2', '[\"admin\",\"staff\"]', '2025-12-20 09:43:38', NULL, '2025-12-20 09:35:39', '2025-12-20 09:43:38'),
(90, 'App\\Models\\User', 2, 'web', 'b94138c02b2b04dcab8ed7a57edac6f476863e49f32e01dace6dbceaeae4b7c7', '[\"staff\"]', '2025-12-20 09:44:42', NULL, '2025-12-20 09:43:39', '2025-12-20 09:44:42'),
(92, 'App\\Models\\User', 1, 'web', '9cdcdea78eb34f45ff80e5c83671bb7c68d9670f2b3d858d42f75d2f0e047fe8', '[\"admin\",\"staff\"]', '2025-12-20 09:48:52', NULL, '2025-12-20 09:48:49', '2025-12-20 09:48:52'),
(93, 'App\\Models\\User', 2, 'web', 'ea8367f2af42d8d2364cdc1543cbf5483c7f94d85ea59730f980df6ee5eb7906', '[\"staff\"]', '2025-12-20 09:50:20', NULL, '2025-12-20 09:48:53', '2025-12-20 09:50:20'),
(94, 'App\\Models\\User', 1, 'web', 'e556d08312f06ee638fcbe235caa75f93580f0dca9520223b668a63b79ee4adc', '[\"admin\",\"staff\"]', '2025-12-20 09:59:21', NULL, '2025-12-20 09:50:24', '2025-12-20 09:59:21'),
(95, 'App\\Models\\User', 2, 'web', 'c7a4eaaaa419c9d2628859ca92d75f952c93e54977e8fc7576e4801cc3b6a46c', '[\"staff\"]', '2025-12-20 10:03:35', NULL, '2025-12-20 09:59:23', '2025-12-20 10:03:35'),
(96, 'App\\Models\\User', 1, 'web', '7ec87cfe7fcd52b80d29fef778b9916f6abb3635a1340dd848e0a8f1a31c4074', '[\"admin\",\"staff\"]', '2025-12-20 10:44:02', NULL, '2025-12-20 10:03:42', '2025-12-20 10:44:02'),
(97, 'App\\Models\\User', 2, 'web', '2966e7ecfef36205970ab2062d61e445ee759f7a4f6a9ba26786979ac0b3d77b', '[\"staff\"]', '2025-12-20 10:44:35', NULL, '2025-12-20 10:44:06', '2025-12-20 10:44:35'),
(98, 'App\\Models\\User', 1, 'web', 'f5ba24f09df742fc1e141363e72bfaa9c5dcd4bba13db8cd28fa62f7b27bad05', '[\"admin\",\"staff\"]', '2025-12-20 11:00:52', NULL, '2025-12-20 10:44:39', '2025-12-20 11:00:52'),
(99, 'App\\Models\\User', 2, 'web', '845e398fd25564ed393a7d51f21c2c96aa9bd3b5f2e35c808a892c836d369884', '[\"staff\"]', '2025-12-20 11:01:19', NULL, '2025-12-20 11:00:54', '2025-12-20 11:01:19'),
(100, 'App\\Models\\User', 1, 'web', 'bb6f65fce69da2294a94e1e179428d4f6697a7f76ed35eedacd49042bf65fec4', '[\"admin\",\"staff\"]', '2025-12-20 11:07:48', NULL, '2025-12-20 11:01:22', '2025-12-20 11:07:48'),
(101, 'App\\Models\\User', 2, 'web', '595a41eb10c93e38e987dfc1d5bb9b668e8dbcadebf9549d4bb9d924c2915e94', '[\"staff\"]', '2025-12-20 11:08:13', NULL, '2025-12-20 11:07:51', '2025-12-20 11:08:13'),
(102, 'App\\Models\\User', 1, 'web', '912d3d11f5acce5242f257272d32349bd236ca04ba809b077e6ac6a1ad46e0b9', '[\"admin\",\"staff\"]', '2025-12-20 11:24:08', NULL, '2025-12-20 11:08:17', '2025-12-20 11:24:08'),
(103, 'App\\Models\\User', 2, 'web', '42fbc56f26e929561b8b851b69e8fa721031c24ef33f19ccb504b2020082baf4', '[\"staff\"]', '2025-12-20 11:24:36', NULL, '2025-12-20 11:24:14', '2025-12-20 11:24:36'),
(104, 'App\\Models\\User', 1, 'web', 'e3d923f65e33db8ee1ba462429796b4fdd01f5abc817c912ea3fde792414d857', '[\"admin\",\"staff\"]', '2025-12-20 11:30:10', NULL, '2025-12-20 11:24:40', '2025-12-20 11:30:10'),
(105, 'App\\Models\\User', 2, 'web', '83278efa5509ea46b206e725d345cd89c999876e00b602c8aa952b215828c98b', '[\"staff\"]', '2025-12-20 11:30:21', NULL, '2025-12-20 11:30:13', '2025-12-20 11:30:21'),
(106, 'App\\Models\\User', 1, 'web', 'cb4b58cba88f11e99bbe309c7e35da08e5eb480cde496745a7c0cf815eda7a11', '[\"admin\",\"staff\"]', '2025-12-20 11:30:48', NULL, '2025-12-20 11:30:26', '2025-12-20 11:30:48'),
(107, 'App\\Models\\User', 2, 'web', 'c856e673848d42b6814dcf1c3a50e2169e63e07c4ed7cf4655609e98e071256b', '[\"staff\"]', '2025-12-20 11:35:32', NULL, '2025-12-20 11:30:51', '2025-12-20 11:35:32'),
(108, 'App\\Models\\User', 1, 'web', 'b6a6ff850d05cbae72202327782737d15bed126f975a324977df8a555c0c8094', '[\"admin\",\"staff\"]', '2025-12-20 11:37:27', NULL, '2025-12-20 11:35:36', '2025-12-20 11:37:27'),
(109, 'App\\Models\\User', 2, 'web', 'a63f7f3ac98aef4c4141b2a79fd2a5289ab95b77c9c91880bf1a5f2ed6e791d7', '[\"staff\"]', '2025-12-20 11:44:07', NULL, '2025-12-20 11:37:30', '2025-12-20 11:44:07'),
(110, 'App\\Models\\User', 1, 'web', 'ea6e6e25892cc9360718909234ea36637a2de1e6f19f53c4c65dda65106463eb', '[\"admin\",\"staff\"]', '2025-12-20 12:02:15', NULL, '2025-12-20 11:44:12', '2025-12-20 12:02:15'),
(111, 'App\\Models\\User', 2, 'web', 'f9903599533a9e0a75b1fe11442a74568afa80730ae61e1ab904c584018a9bf9', '[\"staff\"]', '2025-12-21 01:51:59', NULL, '2025-12-20 12:02:18', '2025-12-21 01:51:59'),
(112, 'App\\Models\\User', 1, 'web', 'bff63734566b4ff2209d40950882346fc421411d7706e0e7f20993cd4f81fa5e', '[\"admin\",\"staff\"]', '2025-12-21 02:07:56', NULL, '2025-12-21 01:53:19', '2025-12-21 02:07:56');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(50) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `stock_quantity` double NOT NULL DEFAULT 0,
  `track_stock` tinyint(1) NOT NULL DEFAULT 1,
  `category_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `price`, `stock_quantity`, `track_stock`, `category_id`, `user_id`, `isActive`, `created_at`, `updated_at`) VALUES
(1, '5-Gallon Round', 25.00, 2, 0, 1, 1, 1, '2025-12-17 00:16:25', '2025-12-19 00:39:12'),
(2, '2.5-Gallon', 10.00, 6, 0, 1, 1, 1, '2025-12-17 00:16:25', '2025-12-19 06:58:05'),
(3, '5-Gallon Round', 300.00, 186, 1, 2, 1, 1, '2025-12-17 00:16:25', '2025-12-20 11:00:45'),
(4, '2.5-Gallon', 189.00, 199, 1, 2, 1, 1, '2025-12-17 00:16:25', '2025-12-19 14:50:57'),
(5, 'Sample Product 1', 300.00, 100, 1, 2, 1, 0, '2025-12-17 06:21:26', '2025-12-18 21:51:48'),
(6, 'Sample Product 2', 300.00, 0, 0, 1, 1, 0, '2025-12-17 06:21:46', '2025-12-17 06:23:08');

-- --------------------------------------------------------

--
-- Table structure for table `sales`
--

CREATE TABLE `sales` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `customer_id` bigint(20) UNSIGNED NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `additional_fee` decimal(8,2) NOT NULL DEFAULT 0.00,
  `discount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `amount_paid` decimal(10,2) DEFAULT NULL,
  `payment_status` enum('pending','paid') NOT NULL DEFAULT 'pending',
  `delivery_status` enum('pending','out_for_delivery','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `type` enum('walk-in','delivery') NOT NULL DEFAULT 'walk-in',
  `date_paid` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `courier_id` bigint(20) UNSIGNED DEFAULT NULL,
  `delivery_address` text DEFAULT NULL,
  `delivery_date_time` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sales`
--

INSERT INTO `sales` (`id`, `user_id`, `customer_id`, `subtotal`, `additional_fee`, `discount`, `amount_paid`, `payment_status`, `delivery_status`, `type`, `date_paid`, `created_at`, `courier_id`, `delivery_address`, `delivery_date_time`) VALUES
(3, 1, 3, 10.00, 0.00, 0.00, 10.00, 'paid', 'pending', 'walk-in', '2025-12-17 14:35:38', '2025-12-17 06:35:38', NULL, NULL, NULL),
(6, 1, 5, 189.00, 0.00, 0.00, 200.00, 'paid', 'pending', 'walk-in', '2025-12-17 14:36:38', '2025-12-17 06:36:38', NULL, NULL, NULL),
(7, 1, 6, 25.00, 0.00, 0.00, 30.00, 'paid', 'pending', 'walk-in', '2025-12-17 14:46:59', '2025-12-17 06:46:59', NULL, NULL, NULL),
(8, 1, 6, 25.00, 0.00, 0.00, 30.00, 'paid', 'pending', 'walk-in', '2025-12-17 14:46:59', '2025-12-17 06:46:59', NULL, NULL, NULL),
(26, 1, 25, 50.00, 0.00, 5.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 17:13:02', '2025-12-20 09:13:02', 2, 'Tagoloan', '2025-12-21T07:12'),
(27, 2, 26, 100.00, 0.00, 0.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 17:26:30', '2025-12-21 02:07:55', 2, 'Tagoloan', '2025-12-20T17:33'),
(28, 1, 27, 40.00, 0.00, 0.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 17:35:30', '2025-12-20 09:35:30', 2, 'Tagoloan', '2025-12-27T17:34'),
(29, 2, 13, 20.00, 0.00, 5.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 17:44:32', '2025-12-20 09:44:32', 2, 'Tagoloan', '2025-12-20T17:49'),
(30, 2, 28, 320.00, 0.00, 5.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 17:50:15', '2025-12-20 09:50:15', 2, 'Tagoloan', '2025-12-21T07:49'),
(31, 2, 29, 900.00, 0.00, 5.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 18:02:38', '2025-12-20 10:02:38', 2, 'Tagoloan', '2025-12-21T07:01'),
(32, 1, 30, 300.00, 10.00, 5.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 18:48:29', '2025-12-20 10:48:29', 3, 'Tagoloan', '2025-12-22T07:09'),
(33, 1, 31, 1200.00, 10.00, 5.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 18:48:21', '2025-12-20 10:48:21', 3, 'Tagoloan', '2025-12-21T07:10'),
(34, 1, 32, 300.00, 10.00, 0.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 18:44:30', '2025-12-20 10:44:30', 2, 'Tagoloan', '2025-12-21T07:17'),
(35, 1, 33, 300.00, 10.00, 0.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 18:44:15', '2025-12-20 10:44:15', 2, 'Tagoloan', '2025-12-21T07:43'),
(36, 1, 34, 900.00, 10.00, 0.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 19:01:03', '2025-12-20 11:01:03', 2, 'Tagoloan', '2025-12-21T08:00'),
(37, 1, 35, 10.00, 10.00, 0.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 19:08:02', '2025-12-20 11:08:02', 2, 'Tagoloan', '2025-12-21T07:07'),
(38, 1, 36, 10.00, 10.00, 0.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-20 19:24:25', '2025-12-20 11:44:02', 2, 'Tagoloan', '2025-12-21T07:23'),
(39, 2, 37, 40.00, 10.00, 0.00, 0.00, 'paid', 'delivered', 'delivery', '2025-12-21 10:04:22', '2025-12-21 02:04:22', 2, 'Tagoloan', '2025-12-21T08:13');

-- --------------------------------------------------------

--
-- Table structure for table `sale_products`
--

CREATE TABLE `sale_products` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `sale_id` bigint(20) UNSIGNED NOT NULL,
  `product_id` bigint(20) UNSIGNED NOT NULL,
  `quantity` int(11) NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sale_products`
--

INSERT INTO `sale_products` (`id`, `sale_id`, `product_id`, `quantity`, `total_price`, `created_at`) VALUES
(3, 3, 2, 1, 10.00, '2025-12-17 06:35:38'),
(6, 6, 4, 1, 189.00, '2025-12-17 06:36:38'),
(7, 7, 1, 1, 25.00, '2025-12-17 06:46:59'),
(8, 8, 1, 1, 25.00, '2025-12-17 06:46:59'),
(30, 26, 2, 5, 50.00, '2025-12-20 09:12:47'),
(31, 27, 1, 4, 100.00, '2025-12-20 09:26:07'),
(32, 28, 2, 4, 40.00, '2025-12-20 09:35:10'),
(33, 29, 2, 2, 20.00, '2025-12-20 09:44:20'),
(34, 30, 2, 2, 20.00, '2025-12-20 09:50:01'),
(35, 30, 3, 1, 300.00, '2025-12-20 09:50:01'),
(36, 31, 3, 3, 900.00, '2025-12-20 10:01:35'),
(37, 32, 3, 1, 300.00, '2025-12-20 10:09:09'),
(38, 33, 3, 4, 1200.00, '2025-12-20 10:10:11'),
(39, 34, 3, 1, 300.00, '2025-12-20 10:17:54'),
(40, 35, 3, 1, 300.00, '2025-12-20 10:43:38'),
(41, 36, 3, 3, 900.00, '2025-12-20 11:00:45'),
(42, 37, 2, 1, 10.00, '2025-12-20 11:07:44'),
(43, 38, 2, 1, 10.00, '2025-12-20 11:24:08'),
(44, 39, 2, 4, 40.00, '2025-12-20 12:13:41');

-- --------------------------------------------------------

--
-- Table structure for table `stock_settings`
--

CREATE TABLE `stock_settings` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `low_stock_threshold` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `fname` varchar(255) NOT NULL,
  `lname` varchar(255) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','courier') NOT NULL DEFAULT 'courier',
  `isActive` tinyint(1) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `fname`, `lname`, `username`, `password`, `role`, `isActive`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Jheval', 'Salcedo', 'admin', '$2y$10$/w4kAuoZbidGFPxLeB.nveaW4zBUzwnfLtQrGrxEKxh3jciV2Mfjy', 'admin', 1, NULL, '2025-12-17 00:16:25', '2025-12-17 00:16:25'),
(2, 'Francis', 'Go', 'courier', '$2y$10$PJqL8PNWLAM7wo1qDWWT.uH/FZg4AspKp8oofLX0R7K.F0kh7tcZu', 'courier', 1, NULL, '2025-12-17 00:16:25', '2025-12-17 00:16:25'),
(3, 'Gusion', 'Paxley', 'Gusion', '$2y$10$tbkNbhy1UaCtYM92WNOSqOLAc9n8.cprPthPqpIZ8hWBKGydY8Tv2', 'courier', 1, NULL, '2025-12-17 13:46:20', '2025-12-17 13:46:20'),
(4, 'Valentina', 'Paxley', 'Valentina', '$2y$10$5Ps0HeRcTz1H.PDal5xMrOwv3MypmGhhUr7Ei9AwTv3jJm4cwm0T6', 'courier', 0, NULL, '2025-12-17 14:04:22', '2025-12-20 11:03:35'),
(5, 'Aamon', 'Paxley', 'Aamon', '$2y$10$ozlYkztON1yrxtHTXFyawO8tpEtvEyLeI8vJQcpzc3sGmFkGrClqK', 'courier', 0, NULL, '2025-12-17 14:07:40', '2025-12-19 04:45:37');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `deliveries`
--
ALTER TABLE `deliveries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `deliveries_sale_id_foreign` (`sale_id`);

--
-- Indexes for table `expenses`
--
ALTER TABLE `expenses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `expenses_user_id_foreign` (`user_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_notifiable_type_notifiable_id_index` (`notifiable_type`,`notifiable_id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `products_category_id_foreign` (`category_id`),
  ADD KEY `products_user_id_foreign` (`user_id`);

--
-- Indexes for table `sales`
--
ALTER TABLE `sales`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sales_user_id_foreign` (`user_id`),
  ADD KEY `sales_customer_id_foreign` (`customer_id`),
  ADD KEY `sales_courier_id_foreign` (`courier_id`);

--
-- Indexes for table `sale_products`
--
ALTER TABLE `sale_products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sale_products_sale_id_foreign` (`sale_id`),
  ADD KEY `sale_products_product_id_foreign` (`product_id`);

--
-- Indexes for table `stock_settings`
--
ALTER TABLE `stock_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_username_unique` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `deliveries`
--
ALTER TABLE `deliveries`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `expenses`
--
ALTER TABLE `expenses`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=113;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `sales`
--
ALTER TABLE `sales`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT for table `sale_products`
--
ALTER TABLE `sale_products`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT for table `stock_settings`
--
ALTER TABLE `stock_settings`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `deliveries`
--
ALTER TABLE `deliveries`
  ADD CONSTRAINT `deliveries_sale_id_foreign` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`);

--
-- Constraints for table `expenses`
--
ALTER TABLE `expenses`
  ADD CONSTRAINT `expenses_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  ADD CONSTRAINT `products_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `sales`
--
ALTER TABLE `sales`
  ADD CONSTRAINT `sales_courier_id_foreign` FOREIGN KEY (`courier_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `sales_customer_id_foreign` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  ADD CONSTRAINT `sales_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `sale_products`
--
ALTER TABLE `sale_products`
  ADD CONSTRAINT `sale_products_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  ADD CONSTRAINT `sale_products_sale_id_foreign` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
