import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'providers/solar_provider.dart';
import 'screens/home_shell.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final provider = SolarProvider();
  await provider.init();

  runApp(
    ChangeNotifierProvider.value(
      value: provider,
      child: const SolarSaathiApp(),
    ),
  );
}

class SolarSaathiApp extends StatelessWidget {
  const SolarSaathiApp({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<SolarProvider>();

    return MaterialApp(
      title: 'Solar Saathi — Solar Rooftop Advisor',
      debugShowCheckedModeBanner: false,
      themeMode: provider.darkMode ? ThemeMode.dark : ThemeMode.light,
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF0E7C47),
        brightness: Brightness.light,
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFF0E7C47),
        brightness: Brightness.dark,
      ),
      home: const HomeShell(),
    );
  }
}
