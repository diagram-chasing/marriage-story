const rollNames = {
	sisters:
		'Asha Rani Meena Kiran Lata Rina Sita Hema Shanti Salma Mira Kavita Nisha Priya Neha Savita Anita Radha Indu Maya Usha Saira Bela Sonal Seema Kamla Zoya Lalita Sejal Sarita Kajal Pooja Alka Deepa Ritu Madhu Uma Shilpa Rekha Jaya Geeta Divya Saroj Veena Aarti Malti Naina Nita Sumi Riya Anu Mini Vani Tara Sana Priti Renu Mita Tina Ruhi Lila Pia Mili Rima Mansi Roma Rita Aliya Gita Soni Richa Anya Anika Kanta Jyoti Ira Prema Hina Rupal Aditi Rupa Esha Nidhi Rhea Isha Anju Reena Dipa Juhi Devi Diya Sapna Kirti Mina Kimi Alia Siya Vidya Janki Nila',
	brothers:
		'Ravi Amit Hari Dev Rajesh Ashok Mohan Satya Anil Karan Sunil Vinay Imran Raju Kabir Vijay Yash Shyam Harish Nitin Sohan Arun Lalit Kamal Arjun Deepak Ajay Ashish Rahul Tarun Suresh Sanjay Amar Adit Ram Rohit Pawan Manoj Abhay Rohan Gopal Varun Akash Sahil Aman Satish Rakesh Mukesh Raj Hemant Jay Shiv Rajiv Samir Ankit Nikhil Jayant Salim Vinod Kavi Atul Uday Pranav Anuj Vishal Tej Anand Yusuf Taj Bharat Lal Om Pratap Kunal Rana Ayan Ishan Prem Hasan Jai Akhil Vikas Suraj Veer Vimal Neel Sonu Alok Raghu Amol Yogi Kiran Biju Vishnu Irfan Anwar Kartik Gopi Vipul Manu'
};

export const names = [rollNames.sisters.split(' '), rollNames.brothers.split(' ')];
export const neighbours = (
	'Asha Kiran Vikram Pankaj Suman Aarti Shyam Kajal Suresh Kishan Harish ' +
	'Pooja Deepak Rekha Geeta Seema Uma Hema Vinay Prem Hari Ram Savita Malti Indu ' +
	'Anita Laxmi Divya Vishal Kamal Gayatri Hira Rajesh Reena Rakesh Sonal Gita Sarita ' +
	'Jaya Lalit Pramod Sakshi Kamla Mukesh Mira Yash Saroj Shivani Arjun Raghu Shanti ' +
	'Usha Veena Vijay Salma Saira Noor Aman Kabir Anwar Anil Neha Asha Tanvi Kavita ' +
	'Ritu Nisha Varun Rina Radha Sejal Sita Rohit Tarun Kiran Pawan Imran Lalita ' +
	'Arun Raju Komal Nitin Aditi Zoya Kajal Soni Abha Dev Maya Amit Harsh Mohit ' +
	'Rani Sohan Kailash Madhu Uma Satish Sanjay Deepa Abhay Munni Prakash Ashok ' +
	'Leela Bela Gopal Rashid Naina Puneet Hemant Shilpa Gaurav Alka Kanta'
).split(' ');
