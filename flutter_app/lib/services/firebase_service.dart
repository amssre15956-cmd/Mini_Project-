import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../models/solar_models.dart';

class FirebaseService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  User? get currentUser => _auth.currentUser;

  Future<UserCredential> signUpWithEmail(String email, String password) =>
      _auth.createUserWithEmailAndPassword(email: email, password: password);

  Future<UserCredential> signInWithEmail(String email, String password) =>
      _auth.signInWithEmailAndPassword(email: email, password: password);

  Future<void> signOut() => _auth.signOut();

  Future<void> saveProfile(UserProfileModel profile) async {
    await _db.collection('users').doc(profile.uid).set({
      ...profile.toMap(),
      'createdAt': FieldValue.serverTimestamp(),
      'updatedAt': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));
  }

  Future<void> saveCalculation(SolarCalculationModel calc) async {
    await _db
        .collection('users')
        .doc(calc.userId)
        .collection('calculations')
        .doc(calc.id)
        .set({
      ...calc.toMap(),
      'createdAt': FieldValue.serverTimestamp(),
    });
  }

  Future<void> saveMonthlyBill(String uid, Map<String, dynamic> billData) async {
    final String id = billData['id'] as String;
    await _db
        .collection('users')
        .doc(uid)
        .collection('monthlyBills')
        .doc(id)
        .set({
      ...billData,
      'createdAt': FieldValue.serverTimestamp(),
    });
  }
}
